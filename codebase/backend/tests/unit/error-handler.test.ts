import express, { type RequestHandler } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ConflictError } from '../../src/shared/errors/app-error.js';
import { errorHandler } from '../../src/shared/middlewares/error-handler.js';
import { requestId } from '../../src/shared/middlewares/request-id.js';

function appThatThrows(handler: RequestHandler) {
  const app = express();
  app.use(requestId);
  app.get('/boom', handler);
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('returns the status, code and message of an AppError', async () => {
    const app = appThatThrows(() => {
      throw new ConflictError('Slot already taken');
    });

    const res = await request(app).get('/boom');

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'CONFLICT', message: 'Slot already taken' });
    expect(res.body.error.details).toBeUndefined();
    expect(typeof res.body.error.requestId).toBe('string');
    expect(res.headers['x-request-id']).toBe(res.body.error.requestId);
  });

  it('turns a ZodError into a 400 VALIDATION_ERROR with details', async () => {
    const app = appThatThrows(() => {
      z.object({ email: z.email() }).parse({ email: 'not-an-email' });
    });

    const res = await request(app).get('/boom');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual([{ path: 'email', message: expect.any(String) }]);
  });

  it('hides unknown errors behind a 500 INTERNAL_ERROR', async () => {
    const app = appThatThrows(() => {
      throw new Error('select * from secrets failed');
    });

    const res = await request(app).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body.error).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
    });
    expect(JSON.stringify(res.body)).not.toContain('secrets');
  });
});
