import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from '../fixtures/fake-supabase.js';

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
const ADMIN_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
  deleteUser: vi.fn(),
  getUserById: vi.fn(),
  serviceInsert: vi.fn(),
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: {
    auth: { admin: { deleteUser: supabase.deleteUser, getUserById: supabase.getUserById } },
    from: (table: string) => ({
      insert: (values: unknown) => supabase.serviceInsert(table, values),
    }),
  },
}));

const { app } = await import('../../src/app.js');

const auth = { Authorization: 'Bearer valid-token' };

function profileRow(overrides: Record<string, unknown> = {}) {
  return {
    id: USER_ID,
    display_name: 'Sana',
    preferred_locale: 'en',
    save_private_entries: false,
    onboarding_intents: [],
    onboarding_completed_at: null,
    deletion_requested_at: null,
    created_at: '2026-11-25T10:00:00.000Z',
    updated_at: '2026-11-25T10:00:00.000Z',
    ...overrides,
  };
}

const consentVersionRows = ['privacy', 'terms'].map((key) => ({
  key,
  version: 1,
  title: key,
  summary: 'S',
  document_path: `/legal/${key}`,
  required: true,
  published_at: '2026-11-26T10:00:00.000Z',
}));

const currentConsentRecords = ['privacy', 'terms'].map((key, i) => ({
  id: `0000000${i}-0000-4000-8000-000000000000`,
  key,
  version: 1,
  granted: true,
  created_at: '2026-11-26T11:00:00.000Z',
}));

let db: FakeDb;

/** Signs the caller in as `sub` with `role`, backed by a fake db with the given tables. */
function signIn(sub: string, role: string, tables: Parameters<typeof createFakeDb>[0]) {
  db = createFakeDb({
    user_roles: { data: [{ role }], error: null },
    consent_versions: { data: consentVersionRows, error: null },
    consent_records: { data: [], error: null },
    ...tables,
  });
  supabase.createUserClient.mockReturnValue(db);
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub, role: 'authenticated' } },
    error: null,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  supabase.serviceInsert.mockResolvedValue({ error: null });
  supabase.deleteUser.mockResolvedValue({ data: {}, error: null });
  supabase.getUserById.mockResolvedValue({
    data: { user: { id: USER_ID, email: 'sana@example.test' } },
    error: null,
  });
});

describe('POST /api/v1/users/me/onboarding', () => {
  const body = { intents: ['manage_stress', 'manage_stress'], preferredLocale: 'ur' };

  it('returns 422 CONSENT_REQUIRED without the current required consents', async () => {
    signIn(USER_ID, 'consumer', { profiles: { data: profileRow(), error: null } });

    const res = await request(app).post('/api/v1/users/me/onboarding').set(auth).send(body);

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('CONSENT_REQUIRED');
    expect(db.updates).toEqual([]);
  });

  it('saves the answers once the consents are current', async () => {
    signIn(USER_ID, 'consumer', {
      profiles: {
        data: profileRow({ onboarding_completed_at: '2026-11-26T12:00:00.000Z' }),
        error: null,
      },
      consent_records: { data: currentConsentRecords, error: null },
    });

    const res = await request(app).post('/api/v1/users/me/onboarding').set(auth).send(body);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ onboardingCompleted: true, needsConsent: [] });
    expect(db.updates).toEqual([
      {
        table: 'profiles',
        values: {
          onboarding_intents: ['manage_stress'],
          preferred_locale: 'ur',
          // A repeat keeps the first completion time.
          onboarding_completed_at: '2026-11-26T12:00:00.000Z',
        },
      },
    ]);
  });

  it('returns 400 for an unknown intent', async () => {
    signIn(USER_ID, 'consumer', { profiles: { data: profileRow(), error: null } });

    const res = await request(app)
      .post('/api/v1/users/me/onboarding')
      .set(auth)
      .send({ intents: ['unknown'], preferredLocale: 'en' });

    expect(res.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/api/v1/users/me/onboarding').send(body);

    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/users/me/deletion-request', () => {
  it('marks the account and writes an audit entry', async () => {
    signIn(USER_ID, 'consumer', { profiles: { data: profileRow(), error: null } });

    const res = await request(app).post('/api/v1/users/me/deletion-request').set(auth);

    expect(res.status).toBe(200);
    expect(db.updates).toHaveLength(1);
    expect(db.updates[0]?.values).toHaveProperty('deletion_requested_at');
    expect(supabase.serviceInsert).toHaveBeenCalledWith('audit_logs', {
      actor_id: USER_ID,
      action: 'user.deletion_requested',
      target_type: 'user',
      target_id: USER_ID,
      metadata: {},
    });
  });

  it('changes nothing when already requested', async () => {
    signIn(USER_ID, 'consumer', {
      profiles: {
        data: profileRow({ deletion_requested_at: '2026-11-26T09:00:00.000Z' }),
        error: null,
      },
    });

    const res = await request(app).post('/api/v1/users/me/deletion-request').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data.deletionRequestedAt).toBe('2026-11-26T09:00:00.000Z');
    expect(db.updates).toEqual([]);
    expect(supabase.serviceInsert).not.toHaveBeenCalled();
  });
});

describe('GET /api/v1/admin/deletion-requests', () => {
  const requestRow = {
    id: USER_ID,
    display_name: 'Sana',
    deletion_requested_at: '2026-11-26T09:00:00.000Z',
    created_at: '2026-11-25T10:00:00.000Z',
  };

  it('lists requests with the account email for a platform admin', async () => {
    signIn(ADMIN_ID, 'platform_admin', { profiles: { data: [requestRow], error: null } });

    const res = await request(app).get('/api/v1/admin/deletion-requests').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      expect.objectContaining({ userId: USER_ID, email: 'sana@example.test' }),
    ]);
    expect(supabase.getUserById).toHaveBeenCalledWith(USER_ID);
  });

  it('returns a null email when the auth user is missing', async () => {
    signIn(ADMIN_ID, 'platform_admin', { profiles: { data: [requestRow], error: null } });
    supabase.getUserById.mockResolvedValue({
      data: { user: null },
      error: { status: 404, message: 'User not found' },
    });

    const res = await request(app).get('/api/v1/admin/deletion-requests').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data[0].email).toBeNull();
  });

  it.each(['consumer', 'moderator'])('returns 403 for a %s', async (role) => {
    signIn(USER_ID, role, {});

    const res = await request(app).get('/api/v1/admin/deletion-requests').set(auth);

    expect(res.status).toBe(403);
    expect(supabase.getUserById).not.toHaveBeenCalled();
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/v1/admin/deletion-requests');

    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/admin/users/:id/delete', () => {
  const path = `/api/v1/admin/users/${USER_ID}/delete`;

  it('deletes a requested account and audits it', async () => {
    signIn(ADMIN_ID, 'platform_admin', {
      profiles: {
        data: profileRow({ deletion_requested_at: '2026-11-26T09:00:00.000Z' }),
        error: null,
      },
    });

    const res = await request(app).post(path).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: USER_ID, deleted: true });
    expect(supabase.deleteUser).toHaveBeenCalledWith(USER_ID);
    expect(supabase.serviceInsert).toHaveBeenCalledWith('audit_logs', {
      actor_id: ADMIN_ID,
      action: 'user.deleted',
      target_type: 'user',
      target_id: USER_ID,
      metadata: { deletionRequestedAt: '2026-11-26T09:00:00.000Z' },
    });
  });

  it('returns 422 when the user has not asked for deletion', async () => {
    signIn(ADMIN_ID, 'platform_admin', { profiles: { data: profileRow(), error: null } });

    const res = await request(app).post(path).set(auth);

    expect(res.status).toBe(422);
    expect(supabase.deleteUser).not.toHaveBeenCalled();
    expect(supabase.serviceInsert).not.toHaveBeenCalled();
  });

  it('returns 422 for the admin deleting their own account', async () => {
    signIn(USER_ID, 'platform_admin', {
      profiles: {
        data: profileRow({ deletion_requested_at: '2026-11-26T09:00:00.000Z' }),
        error: null,
      },
    });

    const res = await request(app).post(path).set(auth);

    expect(res.status).toBe(422);
    expect(supabase.deleteUser).not.toHaveBeenCalled();
  });

  it('returns 403 for a consumer', async () => {
    signIn(ADMIN_ID, 'consumer', {
      profiles: {
        data: profileRow({ deletion_requested_at: '2026-11-26T09:00:00.000Z' }),
        error: null,
      },
    });

    const res = await request(app).post(path).set(auth);

    expect(res.status).toBe(403);
    expect(supabase.deleteUser).not.toHaveBeenCalled();
    expect(supabase.serviceInsert).not.toHaveBeenCalled();
  });

  it('returns 400 for an id that is not a uuid', async () => {
    signIn(ADMIN_ID, 'platform_admin', {});

    const res = await request(app).post('/api/v1/admin/users/not-a-uuid/delete').set(auth);

    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/admin/audit-logs', () => {
  const auditRow = {
    id: '1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d',
    actor_id: ADMIN_ID,
    action: 'user.deleted',
    target_type: 'user',
    target_id: USER_ID,
    metadata: {},
    created_at: '2026-11-27T10:00:00.000Z',
  };

  it('lists entries for a platform admin, filtered by action', async () => {
    signIn(ADMIN_ID, 'platform_admin', { audit_logs: { data: [auditRow], error: null } });

    const res = await request(app).get('/api/v1/admin/audit-logs?action=user.deleted').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      expect.objectContaining({ action: 'user.deleted', actorId: ADMIN_ID, targetId: USER_ID }),
    ]);
    expect(db.filters).toContainEqual({
      table: 'audit_logs',
      column: 'action',
      value: 'user.deleted',
    });
  });

  it('returns 403 for a consumer', async () => {
    signIn(USER_ID, 'consumer', {});

    const res = await request(app).get('/api/v1/admin/audit-logs').set(auth);

    expect(res.status).toBe(403);
  });
});

describe('POST /api/v1/me/consents', () => {
  it('records the private notes choice and updates the profile flag', async () => {
    signIn(USER_ID, 'consumer', {
      consent_versions: {
        data: [
          ...consentVersionRows,
          {
            key: 'private_entries_storage',
            version: 1,
            title: 'Private notes',
            summary: 'S',
            document_path: '/legal/private-entries',
            required: false,
            published_at: '2026-11-26T10:00:00.000Z',
          },
        ],
        error: null,
      },
      consent_records: {
        data: {
          id: '0000000a-0000-4000-8000-000000000000',
          key: 'private_entries_storage',
          version: 1,
          granted: false,
          created_at: '2026-11-27T10:00:00.000Z',
        },
        error: null,
      },
      profiles: { data: null, error: null },
    });

    const res = await request(app)
      .post('/api/v1/me/consents')
      .set(auth)
      .send({ key: 'private_entries_storage', version: 1, granted: false });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ key: 'private_entries_storage', granted: false });
    expect(db.updates).toEqual([{ table: 'profiles', values: { save_private_entries: false } }]);
  });

  it('returns 422 for an outdated version', async () => {
    signIn(USER_ID, 'consumer', {});

    const res = await request(app)
      .post('/api/v1/me/consents')
      .set(auth)
      .send({ key: 'privacy', version: 2, granted: true });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('UNPROCESSABLE');
  });

  it('returns 400 for an unknown key', async () => {
    signIn(USER_ID, 'consumer', {});

    const res = await request(app)
      .post('/api/v1/me/consents')
      .set(auth)
      .send({ key: 'marketing', version: 1, granted: true });

    expect(res.status).toBe(400);
  });
});
