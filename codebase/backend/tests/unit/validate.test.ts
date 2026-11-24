import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { errorHandler } from '../../src/shared/middlewares/error-handler.js';
import { validate } from '../../src/shared/middlewares/validate.js';

const app = express();
app.use(express.json());
app.post(
  '/items/:id',
  validate({
    params: z.object({ id: z.uuid() }),
    query: z.object({ limit: z.coerce.number().int().min(1).default(20) }),
    body: z.object({ title: z.string().min(1) }),
  }),
  (req, res) => {
    res.json({ params: req.params, query: req.query, body: req.body });
  },
);
app.use(errorHandler);

const ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';

describe('validate', () => {
  it('replaces request parts with the parsed values', async () => {
    const res = await request(app).post(`/items/${ID}?limit=5`).send({ title: 'Hello' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ params: { id: ID }, query: { limit: 5 }, body: { title: 'Hello' } });
  });

  it('applies schema defaults', async () => {
    const res = await request(app).post(`/items/${ID}`).send({ title: 'Hello' });

    expect(res.body.query).toEqual({ limit: 20 });
  });

  it('collects errors from every part into one 400 response', async () => {
    const res = await request(app).post('/items/not-a-uuid?limit=0').send({ title: '' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const paths = res.body.error.details.map((detail: { path: string }) => detail.path);
    expect(paths).toEqual(['id', 'limit', 'title']);
  });
});
