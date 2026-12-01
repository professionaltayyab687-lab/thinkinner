import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { Database } from '../../shared/types/database.js';
import { containsPattern } from '../../shared/utils/ilike.js';
import type {
  AdminLesson,
  AdminLessonFilters,
  ContentRef,
  LessonFilters,
  LessonInput,
  LessonSummary,
  LessonUpdate,
  LinkedExercise,
  Topic,
} from './content.types.js';
import { CONTENT_STATUSES, type ContentStatus } from './editorial.js';

/** Any client: the anon client for public reads, the user-scoped one for admin work. */
type Db = UserScopedClient;
type LessonUpdateRow = Database['public']['Tables']['lessons']['Update'];
type Page = { limit: number; after: CursorPosition | null };

// Rows ------------------------------------------------------------------------

const contentRefRowSchema = z.object({ id: z.string(), slug: z.string(), title: z.string() });

const topicRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  sort_order: z.number(),
});

function toTopic(row: unknown): Topic {
  const r = topicRowSchema.parse(row);
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    sortOrder: r.sort_order,
  };
}

const LESSON_SUMMARY_COLUMNS =
  'id, slug, title, summary, reading_minutes, is_demo, status, published_at, topic:topics!inner(id, slug, name)';
const LESSON_FULL_COLUMNS = `${LESSON_SUMMARY_COLUMNS}, body_md, reviewed_by, reviewed_at, deleted_at, created_at, updated_at, lesson_exercises(sort_order, exercise:exercises(id, slug, type, title, summary, duration_minutes, is_demo, status, deleted_at))`;

const lessonSummaryRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  reading_minutes: z.number(),
  is_demo: z.boolean(),
  status: z.enum(CONTENT_STATUSES),
  published_at: z.string().nullable(),
  topic: z.object({ id: z.string(), slug: z.string(), name: z.string() }),
});

const linkedExerciseRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  type: z.string(),
  title: z.string(),
  summary: z.string(),
  duration_minutes: z.number(),
  is_demo: z.boolean(),
  status: z.enum(CONTENT_STATUSES),
  deleted_at: z.string().nullable(),
});

const lessonFullRowSchema = lessonSummaryRowSchema.extend({
  body_md: z.string(),
  reviewed_by: z.string().nullable(),
  reviewed_at: z.string().nullable(),
  deleted_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  lesson_exercises: z.array(
    z.object({ sort_order: z.number(), exercise: linkedExerciseRowSchema.nullable() }),
  ),
});

function toLessonSummary(row: unknown): LessonSummary {
  const r = lessonSummaryRowSchema.parse(row);
  return {
    id: r.id,
    slug: r.slug,
    topic: r.topic,
    title: r.title,
    summary: r.summary,
    readingMinutes: r.reading_minutes,
    isDemo: r.is_demo,
    publishedAt: r.published_at,
  };
}

/**
 * Linked exercises in their lesson order. `publishedOnly` drops exercises that are not live, so
 * public readers never see a link to a draft.
 */
function toLinkedExercises(
  links: z.infer<typeof lessonFullRowSchema>['lesson_exercises'],
  publishedOnly: boolean,
): LinkedExercise[] {
  return [...links]
    .sort((a, b) => a.sort_order - b.sort_order)
    .flatMap(({ exercise: e }) => {
      if (!e || e.deleted_at !== null) return [];
      if (publishedOnly && e.status !== 'published') return [];
      return [
        {
          id: e.id,
          slug: e.slug,
          type: e.type,
          title: e.title,
          summary: e.summary,
          durationMinutes: e.duration_minutes,
          isDemo: e.is_demo,
        },
      ];
    });
}

function toAdminLesson(row: unknown, publishedExercisesOnly = false): AdminLesson {
  const r = lessonFullRowSchema.parse(row);
  return {
    ...toLessonSummary(r),
    bodyMd: r.body_md,
    exercises: toLinkedExercises(r.lesson_exercises, publishedExercisesOnly),
    status: r.status,
    reviewedBy: r.reviewed_by,
    reviewedAt: r.reviewed_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// Topics ----------------------------------------------------------------------

export async function listTopics(db: Db): Promise<Topic[]> {
  const { data, error } = await db
    .from('topics')
    .select('id, slug, name, description, sort_order')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toTopic);
}

export async function findTopicBySlug(db: Db, slug: string): Promise<Topic | null> {
  const { data, error } = await db
    .from('topics')
    .select('id, slug, name, description, sort_order')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw toAppError(error);
  return data ? toTopic(data) : null;
}

// Public lessons --------------------------------------------------------------

/** Published lessons, oldest first (reads like a short course). */
export async function listPublishedLessons(
  db: Db,
  filters: LessonFilters,
  page: Page,
): Promise<LessonSummary[]> {
  let query = db
    .from('lessons')
    .select(LESSON_SUMMARY_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null);
  if (filters.topicId) query = query.eq('topic_id', filters.topicId);
  if (filters.q) query = query.ilike('title', containsPattern(filters.q));
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`published_at.gt."${at}",and(published_at.eq."${at}",id.gt.${id})`);
  }
  const { data, error } = await query
    .order('published_at', { ascending: true })
    .order('id', { ascending: true })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toLessonSummary);
}

export async function findPublishedLessonBySlug(db: Db, slug: string): Promise<AdminLesson> {
  const { data, error } = await db
    .from('lessons')
    .select(LESSON_FULL_COLUMNS)
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .single();
  if (error) throw toAppError(error);
  return toAdminLesson(data, true);
}

/** Whether a lesson is live; used before recording progress. */
export async function isLessonPublished(db: Db, lessonId: string): Promise<boolean> {
  const { data, error } = await db
    .from('lessons')
    .select('id')
    .eq('id', lessonId)
    .eq('status', 'published')
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw toAppError(error);
  return data !== null;
}

/** Slug and title of the live lessons among `ids` (missing, archived or deleted ones are left out). */
export async function listPublishedLessonRefs(db: Db, ids: string[]): Promise<ContentRef[]> {
  if (ids.length === 0) return [];
  const { data, error } = await db
    .from('lessons')
    .select('id, slug, title')
    .in('id', ids)
    .eq('status', 'published')
    .is('deleted_at', null);
  if (error) throw toAppError(error);
  return z.array(contentRefRowSchema).parse(data);
}

// Admin lessons ---------------------------------------------------------------
// RLS (`lessons_*_platform_admin`) gives platform admins every row; routes require the role too.

export async function listAdminLessons(
  db: Db,
  filters: AdminLessonFilters,
  page: Page,
): Promise<AdminLesson[]> {
  let query = db.from('lessons').select(LESSON_FULL_COLUMNS).is('deleted_at', null);
  if (filters.status) query = query.eq('status', filters.status);
  if (filters.topicId) query = query.eq('topic_id', filters.topicId);
  if (filters.isDemo !== undefined) query = query.eq('is_demo', filters.isDemo);
  if (filters.q) query = query.ilike('title', containsPattern(filters.q));
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`updated_at.lt."${at}",and(updated_at.eq."${at}",id.lt.${id})`);
  }
  const { data, error } = await query
    .order('updated_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z
    .array(z.unknown())
    .parse(data)
    .map((row) => toAdminLesson(row));
}

export async function getAdminLesson(db: Db, id: string): Promise<AdminLesson> {
  const { data, error } = await db
    .from('lessons')
    .select(LESSON_FULL_COLUMNS)
    .eq('id', id)
    .is('deleted_at', null)
    .single();
  if (error) throw toAppError(error);
  return toAdminLesson(data);
}

function toLessonRow(input: LessonUpdate): LessonUpdateRow {
  // Only the listed fields are mapped; anything else never reaches the database.
  const row: LessonUpdateRow = {};
  if (input.topicId !== undefined) row.topic_id = input.topicId;
  if (input.slug !== undefined) row.slug = input.slug;
  if (input.title !== undefined) row.title = input.title;
  if (input.summary !== undefined) row.summary = input.summary;
  if (input.bodyMd !== undefined) row.body_md = input.bodyMd;
  if (input.readingMinutes !== undefined) row.reading_minutes = input.readingMinutes;
  if (input.isDemo !== undefined) row.is_demo = input.isDemo;
  return row;
}

export async function insertLesson(db: Db, input: LessonInput): Promise<string> {
  const { data, error } = await db
    .from('lessons')
    .insert({
      topic_id: input.topicId,
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      body_md: input.bodyMd,
      reading_minutes: input.readingMinutes,
      is_demo: input.isDemo,
    })
    .select('id')
    .single();
  if (error) throw toAppError(error);
  return z.object({ id: z.string() }).parse(data).id;
}

/** Updates fields of a lesson that is still in `status` (guards against a concurrent change). */
export async function updateLessonFields(
  db: Db,
  id: string,
  status: ContentStatus,
  input: LessonUpdate,
): Promise<void> {
  const row = toLessonRow(input);
  if (Object.keys(row).length === 0) return;
  await updateLessonRow(db, id, status, row);
}

/** Writes `row` only while the lesson is still in `expected`; 409 if it changed meanwhile. */
export async function updateLessonRow(
  db: Db,
  id: string,
  expected: ContentStatus,
  row: LessonUpdateRow,
): Promise<void> {
  const { data, error } = await db
    .from('lessons')
    .update(row)
    .eq('id', id)
    .eq('status', expected)
    .is('deleted_at', null)
    .select('id');
  if (error) throw toAppError(error);
  if (z.array(z.unknown()).parse(data).length === 0) {
    throw new ConflictError('This item changed meanwhile. Reload and try again');
  }
}

/** Replaces the lesson's linked exercises, keeping the given order. */
export async function replaceLessonExercises(
  db: Db,
  lessonId: string,
  exerciseIds: string[],
): Promise<void> {
  const { error: deleteError } = await db
    .from('lesson_exercises')
    .delete()
    .eq('lesson_id', lessonId);
  if (deleteError) throw toAppError(deleteError);
  if (exerciseIds.length === 0) return;

  const { error } = await db.from('lesson_exercises').insert(
    exerciseIds.map((exerciseId, index) => ({
      lesson_id: lessonId,
      exercise_id: exerciseId,
      sort_order: index,
    })),
  );
  if (error) throw toAppError(error);
}
