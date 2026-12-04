import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { Database, Json } from '../../shared/types/database.js';
import { containsPattern } from '../../shared/utils/ilike.js';
import { CONTENT_STATUSES, type ContentRef, type ContentStatus } from '../content/index.js';
import { EXERCISE_TYPES, type ExerciseSteps, STEPS_SCHEMAS } from './exercises.steps.js';
import type {
  AdminExercise,
  AdminExerciseFilters,
  ExerciseFilters,
  ExerciseInput,
} from './exercises.types.js';

/** Any client: the anon client for public reads, the user-scoped one for admin work. */
type Db = UserScopedClient;
type ExerciseUpdateRow = Database['public']['Tables']['exercises']['Update'];
type Page = { limit: number; after: CursorPosition | null };

const EXERCISE_COLUMNS =
  'id, slug, type, title, summary, duration_minutes, steps, is_demo, status, reviewed_by, reviewed_at, published_at, created_at, updated_at';

const exerciseRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  type: z.enum(EXERCISE_TYPES),
  title: z.string(),
  summary: z.string(),
  duration_minutes: z.number(),
  steps: z.unknown(),
  is_demo: z.boolean(),
  status: z.enum(CONTENT_STATUSES),
  reviewed_by: z.string().nullable(),
  reviewed_at: z.string().nullable(),
  published_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

function toAdminExercise(row: unknown): AdminExercise {
  const r = exerciseRowSchema.parse(row);
  const steps: ExerciseSteps = STEPS_SCHEMAS[r.type].parse(r.steps);
  return {
    id: r.id,
    slug: r.slug,
    type: r.type,
    title: r.title,
    summary: r.summary,
    durationMinutes: r.duration_minutes,
    steps,
    isDemo: r.is_demo,
    publishedAt: r.published_at,
    status: r.status,
    reviewedBy: r.reviewed_by,
    reviewedAt: r.reviewed_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** Validated steps are plain JSON (strings, numbers); this re-checks that for the column type. */
function toJson(steps: ExerciseSteps): NonNullable<Json> {
  return z.array(z.record(z.string(), z.union([z.string(), z.number()]))).parse(steps);
}

function rows(data: unknown): AdminExercise[] {
  return z.array(z.unknown()).parse(data).map(toAdminExercise);
}

// Public ----------------------------------------------------------------------

export async function listPublishedExercises(
  db: Db,
  filters: ExerciseFilters,
  page: Page,
): Promise<AdminExercise[]> {
  let query = db
    .from('exercises')
    .select(EXERCISE_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null);
  if (filters.type) query = query.eq('type', filters.type);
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
  return rows(data);
}

export async function findPublishedExercise(
  db: Db,
  by: { slug: string } | { id: string },
): Promise<AdminExercise | null> {
  let query = db
    .from('exercises')
    .select(EXERCISE_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null);
  query = 'slug' in by ? query.eq('slug', by.slug) : query.eq('id', by.id);
  const { data, error } = await query.maybeSingle();
  if (error) throw toAppError(error);
  return data ? toAdminExercise(data) : null;
}

/** Slug and title of the live exercises among `ids` (missing, archived or deleted ones are left out). */
export async function listPublishedExerciseRefs(db: Db, ids: string[]): Promise<ContentRef[]> {
  if (ids.length === 0) return [];
  const { data, error } = await db
    .from('exercises')
    .select('id, slug, title')
    .in('id', ids)
    .eq('status', 'published')
    .is('deleted_at', null);
  if (error) throw toAppError(error);
  return z.array(z.object({ id: z.string(), slug: z.string(), title: z.string() })).parse(data);
}

// Admin -----------------------------------------------------------------------
// RLS (`exercises_*_platform_admin`) gives platform admins every row; routes require the role too.

export async function listAdminExercises(
  db: Db,
  filters: AdminExerciseFilters,
  page: Page,
): Promise<AdminExercise[]> {
  let query = db.from('exercises').select(EXERCISE_COLUMNS).is('deleted_at', null);
  if (filters.status) query = query.eq('status', filters.status);
  if (filters.type) query = query.eq('type', filters.type);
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
  return rows(data);
}

export async function getAdminExercise(db: Db, id: string): Promise<AdminExercise> {
  const { data, error } = await db
    .from('exercises')
    .select(EXERCISE_COLUMNS)
    .eq('id', id)
    .is('deleted_at', null)
    .single();
  if (error) throw toAppError(error);
  return toAdminExercise(data);
}

export async function insertExercise(db: Db, input: ExerciseInput): Promise<AdminExercise> {
  const { data, error } = await db
    .from('exercises')
    .insert({
      type: input.type,
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      duration_minutes: input.durationMinutes,
      steps: toJson(input.steps),
      is_demo: input.isDemo,
    })
    .select(EXERCISE_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toAdminExercise(data);
}

export type ExerciseFieldsUpdate = Partial<Omit<ExerciseInput, 'type'>>;

export function toExerciseRow(input: ExerciseFieldsUpdate): ExerciseUpdateRow {
  // Only the listed fields are mapped; anything else never reaches the database.
  const row: ExerciseUpdateRow = {};
  if (input.slug !== undefined) row.slug = input.slug;
  if (input.title !== undefined) row.title = input.title;
  if (input.summary !== undefined) row.summary = input.summary;
  if (input.durationMinutes !== undefined) row.duration_minutes = input.durationMinutes;
  if (input.steps !== undefined) row.steps = toJson(input.steps);
  if (input.isDemo !== undefined) row.is_demo = input.isDemo;
  return row;
}

/** Writes `row` only while the exercise is still in `expected`; 409 if it changed meanwhile. */
export async function updateExerciseRow(
  db: Db,
  id: string,
  expected: ContentStatus,
  row: ExerciseUpdateRow,
): Promise<AdminExercise> {
  const { data, error } = await db
    .from('exercises')
    .update(row)
    .eq('id', id)
    .eq('status', expected)
    .is('deleted_at', null)
    .select(EXERCISE_COLUMNS);
  if (error) throw toAppError(error);
  const [updated] = rows(data);
  if (!updated) throw new ConflictError('This item changed meanwhile. Reload and try again');
  return updated;
}
