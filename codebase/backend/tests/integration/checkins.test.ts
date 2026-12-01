import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb, type TableResult } from '../fixtures/fake-supabase.js';

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
const CHECKIN_ID = '11111111-1111-4111-8111-111111111111';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
  serviceInsert: vi.fn(),
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: {
    from: (table: string) => ({
      insert: (values: unknown) => supabase.serviceInsert(table, values),
    }),
  },
  anonClient: null,
}));

const { app } = await import('../../src/app.js');

const auth = { Authorization: 'Bearer valid-token' };

function profile(savePrivateEntries: boolean): TableResult {
  return {
    data: {
      id: USER_ID,
      display_name: null,
      save_private_entries: savePrivateEntries,
      onboarding_intents: [],
      onboarding_completed_at: null,
      deletion_requested_at: null,
      created_at: '2026-11-25T10:00:00.000Z',
      updated_at: '2026-11-25T10:00:00.000Z',
    },
    error: null,
  };
}

let db: FakeDb;

/** The insert echoes back what was stored, as PostgREST does. */
const checkinsEcho: TableResult = () => {
  const stored = db.inserts.find((i) => i.table === 'checkins')?.values as
    | Record<string, unknown>
    | undefined;
  return {
    data: {
      id: CHECKIN_ID,
      feeling: stored?.feeling ?? null,
      intensity: stored?.intensity ?? null,
      tags: stored?.tags ?? [],
      note: stored?.note ?? null,
      created_at: '2026-12-01T10:00:00.000Z',
    },
    error: null,
  };
};

function signIn(tables: Record<string, TableResult> = {}) {
  db = createFakeDb({ user_roles: { data: [{ role: 'consumer' }], error: null }, ...tables });
  supabase.createUserClient.mockReturnValue(db);
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub: USER_ID, role: 'authenticated' } },
    error: null,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  supabase.serviceInsert.mockResolvedValue({ error: null });
});

describe('POST /api/v1/me/checkins', () => {
  it('discards the note when the user has not opted in and says so', async () => {
    signIn({
      profiles: profile(false),
      checkins: checkinsEcho,
      activity_events: { data: null, error: null },
    });

    const res = await request(app)
      .post('/api/v1/me/checkins')
      .set(auth)
      .send({ feeling: 'tired', intensity: 3, tags: ['studies'], note: 'Exams this week' });

    expect(res.status).toBe(201);
    expect(res.body.data.noteSaved).toBe(false);
    expect(res.body.data.note).toBeNull();
    expect(db.inserts[0]?.values).toMatchObject({ user_id: USER_ID, feeling: 'tired', note: null });
    expect(JSON.stringify(db.inserts)).not.toContain('Exams this week');
    expect(db.inserts.map((i) => i.table)).toEqual(['checkins', 'activity_events']);
  });

  it('keeps the note when the user has opted in', async () => {
    signIn({
      profiles: profile(true),
      checkins: checkinsEcho,
      activity_events: { data: null, error: null },
    });

    const res = await request(app)
      .post('/api/v1/me/checkins')
      .set(auth)
      .send({ feeling: 'calm', note: 'A good day' });

    expect(res.status).toBe(201);
    expect(res.body.data.noteSaved).toBe(true);
    expect(db.inserts[0]?.values).toMatchObject({ note: 'A good day' });
  });

  it('stores nothing when only a note is given and the user has not opted in', async () => {
    signIn({ profiles: profile(false), checkins: checkinsEcho });

    const res = await request(app)
      .post('/api/v1/me/checkins')
      .set(auth)
      .send({ note: 'Only this' });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('PRIVATE_ENTRIES_DISABLED');
    expect(db.inserts).toEqual([]);
  });

  it('returns 400 for an empty check-in', async () => {
    signIn();
    const res = await request(app).post('/api/v1/me/checkins').set(auth).send({});
    expect(res.status).toBe(400);
    expect(db.inserts).toEqual([]);
  });

  it('returns 400 for intensity without a feeling', async () => {
    signIn();
    const res = await request(app)
      .post('/api/v1/me/checkins')
      .set(auth)
      .send({ intensity: 4, tags: ['sleep'] });
    expect(res.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/api/v1/me/checkins').send({ feeling: 'okay' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/me/checkins', () => {
  it("lists only the caller's check-ins", async () => {
    signIn({ checkins: { data: [], error: null } });

    const res = await request(app).get('/api/v1/me/checkins').set(auth);

    expect(res.status).toBe(200);
    expect(db.filters).toContainEqual({ table: 'checkins', column: 'user_id', value: USER_ID });
  });

  it('returns 400 when from is after to', async () => {
    signIn();
    const res = await request(app)
      .get('/api/v1/me/checkins')
      .query({ from: '2026-12-02T00:00:00Z', to: '2026-12-01T00:00:00Z' })
      .set(auth);
    expect(res.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/v1/me/checkins');
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/v1/me/checkins/:id', () => {
  it("deletes the caller's own check-in", async () => {
    signIn({ checkins: { data: [{ id: CHECKIN_ID }], error: null } });

    const res = await request(app).delete(`/api/v1/me/checkins/${CHECKIN_ID}`).set(auth);

    expect(res.status).toBe(204);
    expect(db.deletes).toEqual(['checkins']);
    expect(db.filters).toContainEqual({ table: 'checkins', column: 'user_id', value: USER_ID });
  });

  it("returns 404 for another user's check-in (RLS hides it)", async () => {
    signIn({ checkins: { data: [], error: null } });

    const res = await request(app).delete(`/api/v1/me/checkins/${CHECKIN_ID}`).set(auth);

    expect(res.status).toBe(404);
  });

  it('returns 400 for an id that is not a UUID', async () => {
    signIn();
    const res = await request(app).delete('/api/v1/me/checkins/not-a-uuid').set(auth);
    expect(res.status).toBe(400);
    expect(db.deletes).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).delete(`/api/v1/me/checkins/${CHECKIN_ID}`);
    expect(res.status).toBe(401);
  });
});
