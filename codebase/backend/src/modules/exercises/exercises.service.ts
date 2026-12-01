import { anonClient } from '../../integrations/supabase/index.js';
import { ConflictError, NotFoundError, ValidationError } from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { toErrorDetails } from '../../shared/validation/zod-details.js';
import { recordAudit } from '../audit/index.js';
import {
  AUDIT_VERB,
  type ContentRef,
  type EditorialAction,
  isDeletable,
  isEditable,
  nextStatus,
} from '../content/index.js';
import {
  type ExerciseFieldsUpdate,
  findPublishedExercise,
  getAdminExercise,
  insertExercise,
  listAdminExercises,
  listPublishedExerciseRefs,
  listPublishedExercises,
  toExerciseRow,
  updateExerciseRow,
} from './exercises.repository.js';
import { type ExerciseType, STEPS_SCHEMAS } from './exercises.steps.js';
import type {
  AdminExercise,
  AdminExerciseFilters,
  Exercise,
  ExerciseFilters,
  ExerciseInput,
  ExerciseUpdate,
} from './exercises.types.js';

type PageResult<T> = { items: T[]; nextCursor: string | null };

function toPublic(e: AdminExercise): Exercise {
  return {
    id: e.id,
    slug: e.slug,
    type: e.type,
    title: e.title,
    summary: e.summary,
    durationMinutes: e.durationMinutes,
    steps: e.steps,
    isDemo: e.isDemo,
    publishedAt: e.publishedAt,
  };
}

// Public reads use the anon client, so RLS shows only published, non-deleted content.

export async function listExercisePage(
  filters: ExerciseFilters,
  page: PageRequest,
): Promise<PageResult<Exercise>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listPublishedExercises(anonClient, filters, { limit: page.limit, after });
  const result = toPage(rows, page.limit, (row) => ({
    at: row.publishedAt ?? new Date(0).toISOString(),
    id: row.id,
  }));
  return { items: result.items.map(toPublic), nextCursor: result.nextCursor };
}

export async function getExercise(slug: string): Promise<Exercise> {
  const exercise = await findPublishedExercise(anonClient, { slug });
  if (!exercise) throw new NotFoundError();
  return toPublic(exercise);
}

/** The live exercise's type; 404 unless it is published. Used by the progress module. */
export async function getPublishedExerciseType(exerciseId: string): Promise<ExerciseType> {
  const exercise = await findPublishedExercise(anonClient, { id: exerciseId });
  if (!exercise) throw new NotFoundError();
  return exercise.type;
}

/** Live exercises among `ids`, for showing titles in the journey. */
export async function getPublishedExerciseRefs(ids: string[]): Promise<ContentRef[]> {
  return listPublishedExerciseRefs(anonClient, ids);
}

// Admin -----------------------------------------------------------------------

export async function listAdminExercisePage(
  ctx: RequestContext,
  filters: AdminExerciseFilters,
  page: PageRequest,
): Promise<PageResult<AdminExercise>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listAdminExercises(ctx.db, filters, { limit: page.limit, after });
  return toPage(rows, page.limit, (row) => ({ at: row.updatedAt, id: row.id }));
}

export async function getExerciseForAdmin(ctx: RequestContext, id: string): Promise<AdminExercise> {
  return getAdminExercise(ctx.db, id);
}

export async function createExercise(
  ctx: RequestContext,
  input: ExerciseInput,
): Promise<AdminExercise> {
  const exercise = await insertExercise(ctx.db, input);
  await recordAudit({
    actorId: ctx.userId,
    action: 'exercise.created',
    targetType: 'exercise',
    targetId: exercise.id,
    metadata: { type: exercise.type },
  });
  return exercise;
}

/** Edits are allowed in draft and in review. New steps are checked against the stored type. */
export async function updateExercise(
  ctx: RequestContext,
  id: string,
  update: ExerciseUpdate,
): Promise<AdminExercise> {
  const current = await getAdminExercise(ctx.db, id);
  if (!isEditable(current.status)) {
    throw new ConflictError('Archive and restore this exercise before editing it');
  }

  const { steps: rawSteps, ...fields } = update;
  const changes: ExerciseFieldsUpdate = { ...fields };
  if (rawSteps !== undefined) {
    const steps = STEPS_SCHEMAS[current.type].safeParse(rawSteps);
    if (!steps.success) {
      const details = toErrorDetails(steps.error).map((d) => ({ ...d, path: d.path ? `steps.${d.path}` : 'steps' }));
      throw new ValidationError(undefined, details);
    }
    changes.steps = steps.data;
  }

  const row = toExerciseRow(changes);
  const updated =
    Object.keys(row).length === 0 ? current : await updateExerciseRow(ctx.db, id, current.status, row);
  await recordAudit({
    actorId: ctx.userId,
    action: 'exercise.updated',
    targetType: 'exercise',
    targetId: id,
  });
  return updated;
}

/** Runs an editorial action. Publishing records the reviewer. Every change is audited. */
export async function transitionExercise(
  ctx: RequestContext,
  id: string,
  action: EditorialAction,
): Promise<AdminExercise> {
  const current = await getAdminExercise(ctx.db, id);
  const status = nextStatus(current.status, action);
  const now = new Date().toISOString();
  const updated = await updateExerciseRow(
    ctx.db,
    id,
    current.status,
    action === 'publish'
      ? { status, reviewed_by: ctx.userId, reviewed_at: now, published_at: now }
      : { status },
  );
  await recordAudit({
    actorId: ctx.userId,
    action: `exercise.${AUDIT_VERB[action]}`,
    targetType: 'exercise',
    targetId: id,
    metadata: { from: current.status, to: status },
  });
  return updated;
}

/** Soft delete; published exercises must be archived first. */
export async function deleteExercise(ctx: RequestContext, id: string): Promise<void> {
  const current = await getAdminExercise(ctx.db, id);
  if (!isDeletable(current.status)) {
    throw new ConflictError('Archive this exercise before deleting it');
  }
  await updateExerciseRow(ctx.db, id, current.status, { deleted_at: new Date().toISOString() });
  await recordAudit({
    actorId: ctx.userId,
    action: 'exercise.deleted',
    targetType: 'exercise',
    targetId: id,
    metadata: { status: current.status },
  });
}
