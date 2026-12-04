import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb, type TableResult } from '../fixtures/fake-supabase.js';

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
const PRO_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
  inviteUserByEmail: vi.fn(),
  getUserById: vi.fn(),
  serviceFrom: vi.fn(),
  anonFrom: vi.fn(),
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: {
    from: supabase.serviceFrom,
    auth: {
      admin: {
        inviteUserByEmail: supabase.inviteUserByEmail,
        getUserById: supabase.getUserById,
      },
    },
  },
  anonClient: { from: supabase.anonFrom },
}));

const { app } = await import('../../src/app.js');

const auth = { Authorization: 'Bearer valid-token' };
const invite = {
  email: 'new.pro@example.com',
  displayName: 'New Pro',
  professionalType: 'counsellor',
};

let db: FakeDb;
let anon: FakeDb;

function signIn(role: string, tables: Record<string, TableResult> = {}) {
  db = createFakeDb({ user_roles: { data: [{ role }], error: null }, ...tables });
  supabase.createUserClient.mockReturnValue(db);
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub: USER_ID, role: 'authenticated' } },
    error: null,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  anon = createFakeDb({
    professional_profiles: { data: [], error: null },
    availability_slots: { data: [], error: null },
  });
  supabase.anonFrom.mockImplementation((table: string) => anon.from(table));
});

describe('public directory', () => {
  const verifiedOnly = {
    table: 'professional_profiles',
    column: 'verification_status',
    value: 'verified',
  };

  it('only ever queries verified profiles, even for a signed-in admin', async () => {
    signIn('platform_admin');

    const res = await request(app).get('/api/v1/professionals').set(auth);

    expect(res.status).toBe(200);
    expect(anon.filters).toContainEqual(verifiedOnly);
    expect(db.filters.filter((f) => f.table === 'professional_profiles')).toEqual([]);
    expect(supabase.serviceFrom).not.toHaveBeenCalled();
  });

  it('returns 404 for a profile that is not verified', async () => {
    anon = createFakeDb({});

    const res = await request(app).get(`/api/v1/professionals/${PRO_ID}`);

    expect(res.status).toBe(404);
    expect(anon.filters).toContainEqual(verifiedOnly);
  });

  it('ignores a status filter from the caller', async () => {
    const res = await request(app).get('/api/v1/professionals').query({ status: 'pending' });

    expect(res.status).toBe(200);
    expect(anon.filters.filter((f) => f.column === 'verification_status')).toEqual([verifiedOnly]);
  });
});

describe('admin routes', () => {
  it.each(['consumer', 'professional', 'moderator'])(
    'refuses an invite from a %s',
    async (role) => {
      signIn(role);

      const res = await request(app)
        .post('/api/v1/admin/professionals/invite')
        .set(auth)
        .send(invite);

      expect(res.status).toBe(403);
      expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
    },
  );

  it('returns 401 for an invite without a token', async () => {
    const res = await request(app).post('/api/v1/admin/professionals/invite').send(invite);
    expect(res.status).toBe(401);
    expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('returns 400 for an invite with a bad email', async () => {
    signIn('platform_admin');
    const res = await request(app)
      .post('/api/v1/admin/professionals/invite')
      .set(auth)
      .send({ ...invite, email: 'nope' });
    expect(res.status).toBe(400);
    expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it.each([
    '/api/v1/admin/professionals',
    '/api/v1/admin/professionals/pending-count',
    `/api/v1/admin/professionals/${PRO_ID}`,
  ])('refuses %s for a non-admin', async (path) => {
    signIn('professional');
    expect((await request(app).get(path).set(auth)).status).toBe(403);
  });

  it.each(['verify', 'reject', 'suspend'])('refuses %s for a non-admin', async (action) => {
    signIn('professional');
    const res = await request(app)
      .post(`/api/v1/admin/professionals/${PRO_ID}/${action}`)
      .set(auth)
      .send({});
    expect(res.status).toBe(403);
    expect(supabase.serviceFrom).not.toHaveBeenCalled();
  });
});

describe('own availability', () => {
  it('returns 403 for a consumer and 400 for a slot in the past', async () => {
    signIn('consumer');
    expect((await request(app).get('/api/v1/me/availability').set(auth)).status).toBe(403);

    signIn('professional');
    const res = await request(app)
      .post('/api/v1/me/availability')
      .set(auth)
      .send({ startsAt: '2020-01-01T10:00:00Z', endsAt: '2020-01-01T11:00:00Z' });
    expect(res.status).toBe(400);
    expect(db.inserts).toEqual([]);
  });
});
