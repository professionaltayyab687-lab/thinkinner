import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';

describe('GET /api/v1/health', () => {
  it('returns ok in the data envelope', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
    expect(Number.isNaN(Date.parse(res.body.data.time))).toBe(false);
    expect(res.headers['x-request-id']).toEqual(expect.any(String));
  });

  // Unknown /api/v1 paths need a token first (401, see auth.test.ts); others reach notFoundHandler.
  it('returns a NOT_FOUND envelope for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
