import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from '../fixtures/fake-supabase.js';

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: {},
}));

const { app } = await import('../../src/app.js');

const profileRow = {
  id: USER_ID,
  display_name: 'Sana',
  preferred_locale: 'en',
  save_private_entries: false,
  onboarding_intents: [],
  onboarding_completed_at: null,
  deletion_requested_at: null,
  created_at: '2026-11-25T10:00:00.000Z',
  updated_at: '2026-11-25T10:00:00.000Z',
};

const consentVersionRows = [
  {
    key: 'privacy',
    version: 1,
    title: 'Privacy',
    summary: 'S',
    document_path: '/legal/privacy',
    required: true,
    published_at: '2026-11-26T10:00:00.000Z',
  },
  {
    key: 'terms',
    version: 1,
    title: 'Terms',
    summary: 'S',
    document_path: '/legal/terms',
    required: true,
    published_at: '2026-11-26T10:00:00.000Z',
  },
];

let db: FakeDb;

beforeEach(() => {
  vi.resetAllMocks();
  db = createFakeDb({
    user_roles: { data: [{ role: 'consumer' }], error: null },
    profiles: { data: profileRow, error: null },
    consent_versions: { data: consentVersionRows, error: null },
    consent_records: { data: [], error: null },
  });
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub: USER_ID, role: 'authenticated' } },
    error: null,
  });
  supabase.createUserClient.mockReturnValue(db);
});

const auth = { Authorization: 'Bearer valid-token' };

describe('GET /api/v1/users/me', () => {
  it('returns the caller profile and roles in camelCase', async () => {
    const res = await request(app).get('/api/v1/users/me').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      id: USER_ID,
      displayName: 'Sana',
      preferredLocale: 'en',
      savePrivateEntries: false,
      onboardingIntents: [],
      onboardingCompletedAt: null,
      onboardingCompleted: false,
      deletionRequestedAt: null,
      createdAt: '2026-11-25T10:00:00.000Z',
      updatedAt: '2026-11-25T10:00:00.000Z',
      roles: ['consumer'],
      needsConsent: ['privacy', 'terms'],
    });
    expect(db.filters).toContainEqual({ table: 'profiles', column: 'id', value: USER_ID });
  });

  it('returns 404 when the profile is not visible', async () => {
    db = createFakeDb({ user_roles: { data: [{ role: 'consumer' }], error: null } });
    supabase.createUserClient.mockReturnValue(db);

    const res = await request(app).get('/api/v1/users/me').set(auth);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/v1/users/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });
});

describe('PATCH /api/v1/users/me', () => {
  it('updates only the allowed fields, trimming the name', async () => {
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set(auth)
      .send({ displayName: '  Sana  ', preferredLocale: 'ur', savePrivateEntries: true });

    expect(res.status).toBe(200);
    expect(res.body.data.roles).toEqual(['consumer']);
    expect(db.updates).toEqual([
      {
        table: 'profiles',
        // savePrivateEntries changes only through the private_entries_storage consent.
        values: { display_name: 'Sana', preferred_locale: 'ur' },
      },
    ]);
  });

  it('clears the name with null', async () => {
    const res = await request(app).patch('/api/v1/users/me').set(auth).send({ displayName: null });

    expect(res.status).toBe(200);
    expect(db.updates[0]?.values).toEqual({ display_name: null });
  });

  it('never passes unknown fields to the database', async () => {
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set(auth)
      .send({ preferredLocale: 'en', id: 'someone-else', onboarding_completed_at: 'now' });

    expect(res.status).toBe(200);
    expect(db.updates[0]?.values).toEqual({ preferred_locale: 'en' });
  });

  it.each([
    ['an empty body', {}],
    ['an empty name', { displayName: '   ' }],
    ['a name over 80 characters', { displayName: 'a'.repeat(81) }],
    ['an unknown locale', { preferredLocale: 'fr' }],
    ['only the consent-managed flag', { savePrivateEntries: true }],
  ])('returns 400 for %s', async (_label, body) => {
    const res = await request(app).patch('/api/v1/users/me').set(auth).send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(db.updates).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).patch('/api/v1/users/me').send({ displayName: 'Sana' });

    expect(res.status).toBe(401);
  });
});
