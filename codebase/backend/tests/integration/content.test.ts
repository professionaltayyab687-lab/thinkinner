import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb, type TableResult } from '../fixtures/fake-supabase.js';

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
const ADMIN_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const LESSON_ID = 'c0000000-0000-4000-8000-000000000001';
const EXERCISE_ID = 'b0000000-0000-4000-8000-000000000003';
const TOPIC_ID = 'a0000000-0000-4000-8000-000000000001';

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createUserClient: vi.fn(),
  serviceInsert: vi.fn(),
  anon: { current: null as unknown },
}));

vi.mock('../../src/integrations/supabase/index.js', () => ({
  verifierClient: { auth: { getClaims: supabase.getClaims } },
  createUserClient: supabase.createUserClient,
  serviceClient: {
    from: (table: string) => ({
      insert: (values: unknown) => supabase.serviceInsert(table, values),
    }),
  },
  // The public catalogue client; each test sets the fake it should read from.
  get anonClient() {
    return supabase.anon.current;
  },
}));

const { app } = await import('../../src/app.js');

const auth = { Authorization: 'Bearer valid-token' };

function lessonRow(overrides: Record<string, unknown> = {}) {
  return {
    id: LESSON_ID,
    slug: 'what-stress-feels-like',
    title: 'What stress can feel like',
    summary: 'Summary',
    reading_minutes: 3,
    is_demo: true,
    status: 'draft',
    published_at: null,
    topic: { id: TOPIC_ID, slug: 'stress', name: 'Stress' },
    body_md: 'Body',
    reviewed_by: null,
    reviewed_at: null,
    deleted_at: null,
    created_at: '2026-11-30T10:00:00.000Z',
    updated_at: '2026-11-30T10:00:00.000Z',
    lesson_exercises: [],
    ...overrides,
  };
}

function exerciseRow(overrides: Record<string, unknown> = {}) {
  return {
    id: EXERCISE_ID,
    slug: 'end-of-day-reflection',
    type: 'reflection',
    title: 'End-of-day reflection',
    summary: '',
    duration_minutes: 5,
    steps: [{ prompt: 'What took up most of your energy today?' }],
    is_demo: true,
    status: 'published',
    reviewed_by: null,
    reviewed_at: null,
    published_at: '2026-11-30T10:00:00.000Z',
    created_at: '2026-11-30T10:00:00.000Z',
    updated_at: '2026-11-30T10:00:00.000Z',
    ...overrides,
  };
}

/** Reads return the row; updates return it as the one changed row. */
function readWrite(row: Record<string, unknown>): TableResult {
  return (operation) =>
    operation === 'update' ? { data: [row], error: null } : { data: row, error: null };
}

let db: FakeDb;

function signIn(sub: string, role: string, tables: Record<string, TableResult> = {}) {
  db = createFakeDb({ user_roles: { data: [{ role }], error: null }, ...tables });
  supabase.createUserClient.mockReturnValue(db);
  supabase.getClaims.mockResolvedValue({
    data: { claims: { sub, role: 'authenticated' } },
    error: null,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  supabase.serviceInsert.mockResolvedValue({ error: null });
  supabase.anon.current = createFakeDb({});
});

describe('admin content routes reject non-admins', () => {
  const routes: [string, string][] = [
    ['get', '/api/v1/admin/lessons'],
    ['post', '/api/v1/admin/lessons'],
    ['patch', `/api/v1/admin/lessons/${LESSON_ID}`],
    ['delete', `/api/v1/admin/lessons/${LESSON_ID}`],
    ['post', `/api/v1/admin/lessons/${LESSON_ID}/publish`],
    ['get', '/api/v1/admin/exercises'],
    ['post', `/api/v1/admin/exercises/${EXERCISE_ID}/publish`],
  ];

  it.each(routes)('%s %s gives 403 to a consumer', async (method, path) => {
    signIn(USER_ID, 'consumer');
    const res = await request(app)[method as 'get'](path).set(auth).send({});
    expect(res.status).toBe(403);
    expect(db.updates).toEqual([]);
    expect(db.inserts).toEqual([]);
  });

  it('gives 403 to a moderator (content is platform-admin work)', async () => {
    signIn(USER_ID, 'moderator');
    const res = await request(app).post(`/api/v1/admin/lessons/${LESSON_ID}/publish`).set(auth);
    expect(res.status).toBe(403);
  });

  it.each(routes)('%s %s gives 401 without a token', async (method, path) => {
    const res = await request(app)[method as 'get'](path).send({});
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/admin/lessons/:id/:action', () => {
  it('publishes a lesson in review, records the reviewer and audits it', async () => {
    signIn(ADMIN_ID, 'platform_admin', { lessons: readWrite(lessonRow({ status: 'in_review' })) });

    const res = await request(app).post(`/api/v1/admin/lessons/${LESSON_ID}/publish`).set(auth);

    expect(res.status).toBe(200);
    expect(db.updates).toHaveLength(1);
    expect(db.updates[0]?.values).toMatchObject({ status: 'published', reviewed_by: ADMIN_ID });
    expect(db.updates[0]?.values).toHaveProperty('reviewed_at');
    expect(db.updates[0]?.values).toHaveProperty('published_at');
    expect(supabase.serviceInsert).toHaveBeenCalledWith('audit_logs', {
      actor_id: ADMIN_ID,
      action: 'lesson.published',
      target_type: 'lesson',
      target_id: LESSON_ID,
      metadata: { from: 'in_review', to: 'published' },
    });
  });

  it('returns 409 for publishing a draft and changes nothing', async () => {
    signIn(ADMIN_ID, 'platform_admin', { lessons: readWrite(lessonRow({ status: 'draft' })) });

    const res = await request(app).post(`/api/v1/admin/lessons/${LESSON_ID}/publish`).set(auth);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
    expect(db.updates).toEqual([]);
    expect(supabase.serviceInsert).not.toHaveBeenCalled();
  });

  it('archives a published lesson', async () => {
    signIn(ADMIN_ID, 'platform_admin', { lessons: readWrite(lessonRow({ status: 'published' })) });

    const res = await request(app).post(`/api/v1/admin/lessons/${LESSON_ID}/archive`).set(auth);

    expect(res.status).toBe(200);
    expect(db.updates[0]?.values).toEqual({ status: 'archived' });
  });

  it('returns 400 for an unknown action', async () => {
    signIn(ADMIN_ID, 'platform_admin');
    const res = await request(app).post(`/api/v1/admin/lessons/${LESSON_ID}/approve`).set(auth);
    expect(res.status).toBe(400);
  });

  it('refuses to edit a published lesson', async () => {
    signIn(ADMIN_ID, 'platform_admin', { lessons: readWrite(lessonRow({ status: 'published' })) });

    const res = await request(app)
      .patch(`/api/v1/admin/lessons/${LESSON_ID}`)
      .set(auth)
      .send({ title: 'New title' });

    expect(res.status).toBe(409);
    expect(db.updates).toEqual([]);
  });
});

describe('POST /api/v1/admin/exercises', () => {
  it('rejects steps that do not fit the type', async () => {
    signIn(ADMIN_ID, 'platform_admin');

    const res = await request(app)
      .post('/api/v1/admin/exercises')
      .set(auth)
      .send({ type: 'breathing', slug: 'bad', title: 'Bad', steps: [{ prompt: 'Not a phase' }] });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toMatch(/^steps/);
    expect(db.inserts).toEqual([]);
  });
});

describe('POST /api/v1/me/private-entries', () => {
  const body = {
    kind: 'reflection',
    exerciseId: EXERCISE_ID,
    content: { answers: [{ prompt: 'What took up most of your energy?', answer: 'Exams' }] },
  };

  function profile(savePrivateEntries: boolean) {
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

  it('returns 422 PRIVATE_ENTRIES_DISABLED when the user has not opted in', async () => {
    signIn(USER_ID, 'consumer', { profiles: profile(false) });

    const res = await request(app).post('/api/v1/me/private-entries').set(auth).send(body);

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('PRIVATE_ENTRIES_DISABLED');
    expect(db.inserts).toEqual([]);
  });

  it('saves the entry when the user has opted in', async () => {
    supabase.anon.current = createFakeDb({ exercises: { data: exerciseRow(), error: null } });
    signIn(USER_ID, 'consumer', {
      profiles: profile(true),
      private_entries: {
        data: {
          id: '11111111-1111-4111-8111-111111111111',
          kind: 'reflection',
          exercise_id: EXERCISE_ID,
          content: body.content,
          created_at: '2026-11-30T10:00:00.000Z',
        },
        error: null,
      },
    });

    const res = await request(app).post('/api/v1/me/private-entries').set(auth).send(body);

    expect(res.status).toBe(201);
    expect(db.inserts).toEqual([
      {
        table: 'private_entries',
        values: {
          user_id: USER_ID,
          exercise_id: EXERCISE_ID,
          kind: 'reflection',
          content: body.content,
        },
      },
    ]);
  });

  it('returns 400 for an entry with no answer', async () => {
    signIn(USER_ID, 'consumer', { profiles: profile(true) });

    const res = await request(app)
      .post('/api/v1/me/private-entries')
      .set(auth)
      .send({ ...body, content: { answers: [{ prompt: 'P', answer: '   ' }] } });

    expect(res.status).toBe(400);
    expect(db.inserts).toEqual([]);
  });
});

describe('PUT /api/v1/me/lessons/:lessonId/progress', () => {
  it('completes a published lesson and records the activity event once', async () => {
    supabase.anon.current = createFakeDb({ lessons: { data: { id: LESSON_ID }, error: null } });
    signIn(USER_ID, 'consumer', {
      lesson_progress: (operation) =>
        operation === 'upsert'
          ? {
              data: {
                lesson_id: LESSON_ID,
                status: 'completed',
                completed_at: '2026-11-30T10:00:00.000Z',
                updated_at: '2026-11-30T10:00:00.000Z',
              },
              error: null,
            }
          : { data: null, error: { code: 'PGRST116', message: 'no rows' } },
      activity_events: { data: null, error: null },
    });

    const res = await request(app)
      .put(`/api/v1/me/lessons/${LESSON_ID}/progress`)
      .set(auth)
      .send({ status: 'completed' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('completed');
    expect(db.inserts.map((i) => i.table)).toEqual(['lesson_progress', 'activity_events']);
    expect(db.inserts[1]?.values).toEqual({
      user_id: USER_ID,
      type: 'lesson_completed',
      ref_type: 'lesson',
      ref_id: LESSON_ID,
    });
  });

  it('returns 404 for a lesson that is not published', async () => {
    signIn(USER_ID, 'consumer');

    const res = await request(app)
      .put(`/api/v1/me/lessons/${LESSON_ID}/progress`)
      .set(auth)
      .send({ status: 'completed' });

    expect(res.status).toBe(404);
    expect(db.inserts).toEqual([]);
  });
});
