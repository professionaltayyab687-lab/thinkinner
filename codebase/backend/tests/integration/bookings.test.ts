import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb, type TableResult } from '../fixtures/fake-supabase.js';

const CONSUMER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
const PRO_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const OTHER_PRO_ID = '1a2b3c4d-5e6f-4a1b-9c2d-3e4f5a6b7c8d';
const BOOKING_ID = '11111111-1111-4111-8111-111111111111';
const SLOT_ID = '22222222-2222-4222-8222-222222222222';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
  serviceFrom: vi.fn(),
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: { from: supabase.serviceFrom },
  anonClient: null,
}));

const { app } = await import('../../src/app.js');

const auth = { Authorization: 'Bearer valid-token' };

function bookingRow(status = 'requested') {
  return {
    id: BOOKING_ID,
    consumer_id: CONSUMER_ID,
    professional_id: PRO_ID,
    slot_id: SLOT_ID,
    status,
    message: 'Hello',
    decided_at: null,
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-01T10:00:00.000Z',
    availability_slots: {
      starts_at: '2099-01-01T10:00:00.000Z',
      ends_at: '2099-01-01T10:50:00.000Z',
    },
  };
}

type RpcResult = { data: unknown; error: { code: string; message: string } | null };

let db: FakeDb;
let service: FakeDb;
const rpc = vi.fn<(name: string, args: unknown) => Promise<RpcResult>>();

function signIn(sub: string, role: string, tables: Record<string, TableResult> = {}) {
  db = createFakeDb({
    user_roles: { data: [{ role }], error: null },
    activity_events: { data: null, error: null },
    ...tables,
  });
  supabase.createUserClient.mockReturnValue({ from: db.from, rpc });
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub, role: 'authenticated' } },
    error: null,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  service = createFakeDb({
    professional_profiles: {
      data: [
        {
          user_id: PRO_ID,
          display_name: 'Dr Example',
          title: null,
          professional_type: 'counsellor',
        },
      ],
      error: null,
    },
    profiles: { data: [{ id: CONSUMER_ID, display_name: 'Sana' }], error: null },
    activity_events: { data: null, error: null },
  });
  supabase.serviceFrom.mockImplementation((table: string) => service.from(table));
});

describe('POST /api/v1/booking-requests', () => {
  it('gives one of two requests for the same slot a 409', async () => {
    signIn(CONSUMER_ID, 'consumer', { booking_requests: { data: bookingRow(), error: null } });
    // The database function lets the first caller hold the slot and refuses the second.
    let held = false;
    rpc.mockImplementation(() => {
      if (held) {
        return Promise.resolve({
          data: null,
          error: { code: 'P0001', message: 'slot_unavailable' },
        });
      }
      held = true;
      return Promise.resolve({ data: { id: BOOKING_ID }, error: null });
    });

    const send = () =>
      request(app).post('/api/v1/booking-requests').set(auth).send({ slotId: SLOT_ID });
    const responses = await Promise.all([send(), send()]);

    expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(db.inserts.filter((i) => i.table === 'activity_events')).toHaveLength(1);
  });

  it.each([
    ['23505', 'duplicate key', 409],
    ['P0001', 'professional_not_verified', 404],
    ['P0001', 'self_booking', 422],
  ])('maps database error %s %s to %i', async (code, message, status) => {
    signIn(CONSUMER_ID, 'consumer');
    rpc.mockResolvedValue({ data: null, error: { code, message } });

    const res = await request(app)
      .post('/api/v1/booking-requests')
      .set(auth)
      .send({ slotId: SLOT_ID });

    expect(res.status).toBe(status);
    expect(db.inserts).toEqual([]);
  });

  it('returns 400 without a slot, 401 without a token, 403 without the consumer role', async () => {
    signIn(CONSUMER_ID, 'consumer');
    expect((await request(app).post('/api/v1/booking-requests').set(auth).send({})).status).toBe(
      400,
    );
    expect(
      (await request(app).post('/api/v1/booking-requests').send({ slotId: SLOT_ID })).status,
    ).toBe(401);

    signIn(PRO_ID, 'professional');
    const res = await request(app)
      .post('/api/v1/booking-requests')
      .set(auth)
      .send({ slotId: SLOT_ID });
    expect(res.status).toBe(403);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe('professional actions on a request', () => {
  const verifiedOwnProfile = (status = 'verified'): TableResult => ({
    data: {
      user_id: PRO_ID,
      display_name: 'Dr Example',
      title: null,
      professional_type: 'counsellor',
      specialties: [],
      languages: ['English'],
      gender: 'female',
      session_formats: ['online'],
      fee_pkr: null,
      session_minutes: 50,
      city: null,
      is_demo: false,
      created_at: '2026-12-01T10:00:00.000Z',
      bio: 'Bio',
      approach: null,
      cancellation_policy: null,
      verification_status: status,
      verified_at: null,
      verified_by: null,
      updated_at: '2026-12-01T10:00:00.000Z',
    },
    error: null,
  });

  it('confirms an own request and never returns the consumer id', async () => {
    let status = 'requested';
    signIn(PRO_ID, 'professional', {
      professional_profiles: verifiedOwnProfile(),
      booking_requests: (operation) => {
        if (operation === 'update') {
          status = 'confirmed';
          return { data: [{ id: BOOKING_ID }], error: null };
        }
        return { data: bookingRow(status), error: null };
      },
    });

    const res = await request(app).post(`/api/v1/booking-requests/${BOOKING_ID}/confirm`).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('confirmed');
    expect(res.body.data.consumer).toEqual({ displayName: 'Sana' });
    expect(JSON.stringify(res.body)).not.toContain(CONSUMER_ID);
    expect(service.inserts[0]?.values).toMatchObject({
      user_id: CONSUMER_ID,
      type: 'booking_confirmed',
    });
  });

  it.each(['confirm', 'decline', 'complete'])(
    "can't %s another professional's request",
    async (action) => {
      // No booking row for this caller: the query filters on professional_id, and RLS agrees.
      signIn(OTHER_PRO_ID, 'professional', { professional_profiles: verifiedOwnProfile() });

      const res = await request(app)
        .post(`/api/v1/booking-requests/${BOOKING_ID}/${action}`)
        .set(auth);

      expect(res.status).toBe(404);
      expect(db.updates).toEqual([]);
      expect(db.filters).toContainEqual({
        table: 'booking_requests',
        column: 'professional_id',
        value: OTHER_PRO_ID,
      });
    },
  );

  it('refuses confirmation from a profile that is not verified', async () => {
    signIn(PRO_ID, 'professional', { professional_profiles: verifiedOwnProfile('suspended') });

    const res = await request(app).post(`/api/v1/booking-requests/${BOOKING_ID}/confirm`).set(auth);

    expect(res.status).toBe(422);
    expect(db.updates).toEqual([]);
  });

  it('refuses a transition the current status does not allow', async () => {
    signIn(PRO_ID, 'professional', {
      booking_requests: { data: bookingRow('declined'), error: null },
    });

    const res = await request(app)
      .post(`/api/v1/booking-requests/${BOOKING_ID}/complete`)
      .set(auth);

    expect(res.status).toBe(409);
    expect(db.updates).toEqual([]);
  });

  it('returns 403 for a consumer', async () => {
    signIn(CONSUMER_ID, 'consumer');
    const res = await request(app).post(`/api/v1/booking-requests/${BOOKING_ID}/confirm`).set(auth);
    expect(res.status).toBe(403);
  });
});

describe('POST /api/v1/booking-requests/:id/cancel', () => {
  it("returns 404 for another consumer's booking", async () => {
    signIn(CONSUMER_ID, 'consumer');

    const res = await request(app).post(`/api/v1/booking-requests/${BOOKING_ID}/cancel`).set(auth);

    expect(res.status).toBe(404);
    expect(db.filters).toContainEqual({
      table: 'booking_requests',
      column: 'consumer_id',
      value: CONSUMER_ID,
    });
  });
});
