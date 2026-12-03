import { z } from 'zod';
import { serviceClient, type UserScopedClient } from '../../integrations/supabase/index.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import { reflectionContentSchema, thoughtRecordContentSchema } from './progress.schemas.js';
import {
  ACTIVITY_EVENT_TYPES,
  ACTIVITY_REF_TYPES,
  JOURNEY_EVENT_TYPES,
  type ActivityEvent,
  type ActivityEventInput,
  type ActivityEventType,
  type ExerciseCompletion,
  type LessonProgress,
  type LessonProgressStatus,
  type PrivateEntry,
  type PrivateEntryInput,
  type PrivateEntryKind,
} from './progress.types.js';

// Every query runs on the caller's user-scoped client and filters on the caller's id; RLS limits
// all of these tables to their owner as well. The one exception is `insertActivityEventAsService`.

type Db = UserScopedClient;

// Lesson progress -------------------------------------------------------------

const PROGRESS_COLUMNS = 'lesson_id, status, completed_at, updated_at';

const progressRowSchema = z.object({
  lesson_id: z.string(),
  status: z.enum(['started', 'completed']),
  completed_at: z.string().nullable(),
  updated_at: z.string(),
});

function toLessonProgress(row: unknown): LessonProgress {
  const r = progressRowSchema.parse(row);
  return {
    lessonId: r.lesson_id,
    status: r.status,
    completedAt: r.completed_at,
    updatedAt: r.updated_at,
  };
}

export async function listLessonProgress(db: Db, userId: string): Promise<LessonProgress[]> {
  const { data, error } = await db
    .from('lesson_progress')
    .select(PROGRESS_COLUMNS)
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1000);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toLessonProgress);
}

export async function findLessonProgress(
  db: Db,
  userId: string,
  lessonId: string,
): Promise<LessonProgress | null> {
  const { data, error } = await db
    .from('lesson_progress')
    .select(PROGRESS_COLUMNS)
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .maybeSingle();
  if (error) throw toAppError(error);
  return data ? toLessonProgress(data) : null;
}

export async function upsertLessonProgress(
  db: Db,
  userId: string,
  lessonId: string,
  status: LessonProgressStatus,
  completedAt: string | null,
): Promise<LessonProgress> {
  const { data, error } = await db
    .from('lesson_progress')
    .upsert(
      { user_id: userId, lesson_id: lessonId, status, completed_at: completedAt },
      { onConflict: 'user_id,lesson_id' },
    )
    .select(PROGRESS_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toLessonProgress(data);
}

// Exercise completions --------------------------------------------------------

const completionRowSchema = z.object({
  id: z.string(),
  exercise_id: z.string(),
  completed_at: z.string(),
});

function toCompletion(row: unknown): ExerciseCompletion {
  const r = completionRowSchema.parse(row);
  return { id: r.id, exerciseId: r.exercise_id, completedAt: r.completed_at };
}

export async function insertExerciseCompletion(
  db: Db,
  userId: string,
  exerciseId: string,
): Promise<ExerciseCompletion> {
  const { data, error } = await db
    .from('exercise_completions')
    .insert({ user_id: userId, exercise_id: exerciseId })
    .select('id, exercise_id, completed_at')
    .single();
  if (error) throw toAppError(error);
  return toCompletion(data);
}

/** Newest first, capped; enough for per-exercise counts in Increment 1. */
export async function listExerciseCompletions(
  db: Db,
  userId: string,
): Promise<ExerciseCompletion[]> {
  const { data, error } = await db
    .from('exercise_completions')
    .select('id, exercise_id, completed_at')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(1000);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toCompletion);
}

// Activity events -------------------------------------------------------------

export async function insertActivityEvent(
  db: Db,
  userId: string,
  event: ActivityEventInput,
): Promise<void> {
  const { error } = await db.from('activity_events').insert({
    user_id: userId,
    type: event.type,
    ref_type: event.refType,
    ref_id: event.refId,
  });
  if (error) throw toAppError(error);
}

/**
 * Records an event in another user's journey, e.g. `booking_confirmed` for the consumer when the
 * professional confirms. Called only from routes guarded by `requireRole`.
 */
export async function insertActivityEventAsService(
  userId: string,
  event: ActivityEventInput,
): Promise<void> {
  // RLS bypass: activity_events only accepts inserts from the owner; the actor here is someone else.
  const { error } = await serviceClient.from('activity_events').insert({
    user_id: userId,
    type: event.type,
    ref_type: event.refType,
    ref_id: event.refId,
  });
  if (error) throw toAppError(error);
}

const activityRowSchema = z.object({
  id: z.string(),
  type: z.enum(ACTIVITY_EVENT_TYPES),
  ref_type: z.enum(ACTIVITY_REF_TYPES),
  ref_id: z.string(),
  created_at: z.string(),
});

function toActivityEvent(row: unknown): ActivityEvent {
  const r = activityRowSchema.parse(row);
  return { id: r.id, type: r.type, refType: r.ref_type, refId: r.ref_id, createdAt: r.created_at };
}

/** The caller's latest events, newest first. */
export async function listRecentActivity(
  db: Db,
  userId: string,
  limit: number,
): Promise<ActivityEvent[]> {
  const { data, error } = await db
    .from('activity_events')
    .select('id, type, ref_type, ref_id, created_at')
    .eq('user_id', userId)
    .in('type', [...JOURNEY_EVENT_TYPES])
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toActivityEvent);
}

/** Events of the given types since `since` (inclusive), capped; enough for monthly counts. */
export async function listActivitySince(
  db: Db,
  userId: string,
  since: string,
  types: ActivityEventType[],
): Promise<ActivityEvent[]> {
  const { data, error } = await db
    .from('activity_events')
    .select('id, type, ref_type, ref_id, created_at')
    .eq('user_id', userId)
    .in('type', types)
    .gte('created_at', since)
    .limit(5000);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toActivityEvent);
}

// Private entries (SENSITIVE) -------------------------------------------------

/** How many private entries the caller has saved (count only, no content read). */
export async function countPrivateEntries(db: Db, userId: string): Promise<number> {
  const { count, error } = await db
    .from('private_entries')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error) throw toAppError(error);
  return count ?? 0;
}

const ENTRY_COLUMNS = 'id, kind, exercise_id, content, created_at';

const entryRowSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string(),
    kind: z.literal('reflection'),
    exercise_id: z.string().nullable(),
    content: reflectionContentSchema,
    created_at: z.string(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('thought_record'),
    exercise_id: z.string().nullable(),
    content: thoughtRecordContentSchema,
    created_at: z.string(),
  }),
]);

function toPrivateEntry(row: unknown): PrivateEntry {
  const r = entryRowSchema.parse(row);
  const base = { id: r.id, exerciseId: r.exercise_id, createdAt: r.created_at };
  return r.kind === 'reflection'
    ? { ...base, kind: r.kind, content: r.content }
    : { ...base, kind: r.kind, content: r.content };
}

/** RLS also refuses the insert unless the caller's profile has saving turned on. */
export async function insertPrivateEntry(
  db: Db,
  userId: string,
  input: PrivateEntryInput,
): Promise<PrivateEntry> {
  const { data, error } = await db
    .from('private_entries')
    .insert({
      user_id: userId,
      exercise_id: input.exerciseId ?? null,
      kind: input.kind,
      content: input.content,
    })
    .select(ENTRY_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toPrivateEntry(data);
}

export async function listPrivateEntries(
  db: Db,
  userId: string,
  filters: { kind?: PrivateEntryKind | undefined },
  page: { limit: number; after: CursorPosition | null },
): Promise<PrivateEntry[]> {
  let query = db.from('private_entries').select(ENTRY_COLUMNS).eq('user_id', userId);
  if (filters.kind) query = query.eq('kind', filters.kind);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.lt."${at}",and(created_at.eq."${at}",id.lt.${id})`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toPrivateEntry);
}

/** Hard delete. 404 when the entry does not exist or belongs to someone else. */
export async function deletePrivateEntry(db: Db, userId: string, id: string): Promise<void> {
  const { data, error } = await db
    .from('private_entries')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id');
  if (error) throw toAppError(error);
  if (z.array(z.unknown()).parse(data).length === 0) throw new NotFoundError();
}
