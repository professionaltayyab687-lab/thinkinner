import { AuthRetryableFetchError } from '@supabase/supabase-js';
import express from 'express';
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
const { authenticate, optionalAuth, requireRole } = await import('../../src/modules/auth/index.js');
const { errorHandler } = await import('../../src/shared/middlewares/error-handler.js');

/** Valid tokens are `valid-token`; any other token is rejected like a bad signature. */
function signInAs(roles: string[]): FakeDb {
  const db = createFakeDb({
    user_roles: { data: roles.map((role) => ({ role })), error: null },
  });
  supabase.getClaims.mockImplementation(async (token: string) =>
    token === 'valid-token'
      ? { data: { claims: { sub: USER_ID, role: 'authenticated' } }, error: null }
      : { data: null, error: new Error('invalid JWT') },
  );
  supabase.createUserClient.mockReturnValue(db);
  return db;
}

// A small app exposing the caller, to test the middlewares on their own.
const guarded = express();
guarded.get('/me', authenticate, (req, res) => {
  res.json({ userId: req.auth?.userId, roles: req.auth?.roles });
});
guarded.get('/optional', optionalAuth, (req, res) => {
  res.json({ userId: req.auth?.userId ?? null });
});
guarded.get('/admin', authenticate, requireRole('platform_admin', 'moderator'), (_req, res) => {
  res.json({ ok: true });
});
guarded.use(errorHandler);

beforeEach(() => {
  vi.resetAllMocks();
  signInAs(['consumer']);
});

describe('authenticate', () => {
  it('returns 401 in the error envelope without an Authorization header', async () => {
    const res = await request(app).get('/api/v1/users/me');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: expect.any(String),
        requestId: res.headers['x-request-id'],
      },
    });
    expect(supabase.getClaims).not.toHaveBeenCalled();
  });

  it('returns 401 for a malformed Authorization header', async () => {
    const res = await request(guarded).get('/me').set('Authorization', 'Basic abc');

    expect(res.status).toBe(401);
    expect(supabase.getClaims).not.toHaveBeenCalled();
  });

  it('returns 401 for an invalid token', async () => {
    const res = await request(guarded).get('/me').set('Authorization', 'Bearer forged-token');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 for a token that is not a signed-in user', async () => {
    supabase.getClaims.mockResolvedValue({ data: { claims: { role: 'anon' } }, error: null });

    const res = await request(guarded).get('/me').set('Authorization', 'Bearer valid-token');

    expect(res.status).toBe(401);
  });

  it('returns 503 when Supabase cannot be reached', async () => {
    supabase.getClaims.mockResolvedValue({
      data: null,
      error: new AuthRetryableFetchError('fetch failed', 0),
    });

    const res = await request(guarded).get('/me').set('Authorization', 'Bearer valid-token');

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
  });

  it('attaches the user id and roles for a valid token', async () => {
    const db = signInAs(['consumer', 'professional', 'not_a_role']);

    const res = await request(guarded).get('/me').set('Authorization', 'Bearer valid-token');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: USER_ID, roles: ['consumer', 'professional'] });
    expect(supabase.createUserClient).toHaveBeenCalledWith('valid-token');
    expect(db.filters).toContainEqual({ table: 'user_roles', column: 'user_id', value: USER_ID });
  });

  it('protects unknown /api/v1 paths too', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(401);
  });
});

describe('optionalAuth', () => {
  it('lets anonymous requests through', async () => {
    const res = await request(guarded).get('/optional');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: null });
  });

  it('still rejects an invalid token', async () => {
    const res = await request(guarded).get('/optional').set('Authorization', 'Bearer forged-token');

    expect(res.status).toBe(401);
  });
});

describe('requireRole', () => {
  it('returns 403 for a consumer', async () => {
    const res = await request(guarded).get('/admin').set('Authorization', 'Bearer valid-token');

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows a caller holding any of the roles', async () => {
    signInAs(['consumer', 'moderator']);

    const res = await request(guarded).get('/admin').set('Authorization', 'Bearer valid-token');

    expect(res.status).toBe(200);
  });

  it('returns 401 when used without authenticate', async () => {
    const bare = express();
    bare.get('/admin', requireRole('platform_admin'), (_req, res) => {
      res.json({ ok: true });
    });
    bare.use(errorHandler);

    const res = await request(bare).get('/admin');

    expect(res.status).toBe(401);
  });
});
