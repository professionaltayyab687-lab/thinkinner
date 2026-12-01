import { anonClient } from '../../integrations/supabase/index.js';
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { recordAudit } from '../audit/index.js';
import {
  findPublishedLessonBySlug,
  findTopicBySlug,
  getAdminLesson,
  insertLesson,
  isLessonPublished,
  listAdminLessons,
  listPublishedLessonRefs,
  listPublishedLessons,
  listTopics,
  replaceLessonExercises,
  updateLessonFields,
  updateLessonRow,
} from './content.repository.js';
import type {
  AdminLesson,
  AdminLessonFilters,
  ContentRef,
  Lesson,
  LessonInput,
  LessonSummary,
  LessonUpdate,
  Topic,
} from './content.types.js';
import {
  AUDIT_VERB,
  type EditorialAction,
  isDeletable,
  isEditable,
  nextStatus,
} from './editorial.js';

type PageResult<T> = { items: T[]; nextCursor: string | null };

// Public reads use the anon client, so RLS shows only published, non-deleted content even when
// the caller is signed in as an admin. Queries filter on status as well.

export async function getTopics(): Promise<Topic[]> {
  return listTopics(anonClient);
}

export async function getTopic(slug: string): Promise<Topic> {
  const topic = await findTopicBySlug(anonClient, slug);
  if (!topic) throw new NotFoundError();
  return topic;
}

export async function listLessonPage(
  filters: { topic?: string | undefined; q?: string | undefined },
  page: PageRequest,
): Promise<PageResult<LessonSummary>> {
  const topicId = filters.topic ? (await getTopic(filters.topic)).id : undefined;
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listPublishedLessons(
    anonClient,
    { topicId, q: filters.q },
    { limit: page.limit, after },
  );
  return toPage(rows, page.limit, (row) => ({
    // Published rows always have published_at; the id breaks ties.
    at: row.publishedAt ?? new Date(0).toISOString(),
    id: row.id,
  }));
}

export async function getLesson(slug: string): Promise<Lesson> {
  const lesson = await findPublishedLessonBySlug(anonClient, slug);
  return {
    id: lesson.id,
    slug: lesson.slug,
    topic: lesson.topic,
    title: lesson.title,
    summary: lesson.summary,
    readingMinutes: lesson.readingMinutes,
    isDemo: lesson.isDemo,
    publishedAt: lesson.publishedAt,
    bodyMd: lesson.bodyMd,
    exercises: lesson.exercises,
  };
}

/** 404 unless the lesson is live. Used by the progress module. */
export async function assertLessonPublished(lessonId: string): Promise<void> {
  if (!(await isLessonPublished(anonClient, lessonId))) throw new NotFoundError();
}

// Admin -----------------------------------------------------------------------

/** Live lessons among `ids`, for showing titles in the journey. */
export async function getPublishedLessonRefs(ids: string[]): Promise<ContentRef[]> {
  return listPublishedLessonRefs(anonClient, ids);
}

export async function listAdminLessonPage(
  ctx: RequestContext,
  filters: AdminLessonFilters,
  page: PageRequest,
): Promise<PageResult<AdminLesson>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listAdminLessons(ctx.db, filters, { limit: page.limit, after });
  return toPage(rows, page.limit, (row) => ({ at: row.updatedAt, id: row.id }));
}

export async function getLessonForAdmin(ctx: RequestContext, id: string): Promise<AdminLesson> {
  return getAdminLesson(ctx.db, id);
}

export async function createLesson(ctx: RequestContext, input: LessonInput): Promise<AdminLesson> {
  const id = await insertLesson(ctx.db, input);
  if (input.exerciseIds.length > 0) await replaceLessonExercises(ctx.db, id, input.exerciseIds);
  await recordAudit({
    actorId: ctx.userId,
    action: 'lesson.created',
    targetType: 'lesson',
    targetId: id,
  });
  return getAdminLesson(ctx.db, id);
}

/** Edits are allowed in draft and in review; published content is archived and restored first. */
export async function updateLesson(
  ctx: RequestContext,
  id: string,
  update: LessonUpdate,
): Promise<AdminLesson> {
  const current = await getAdminLesson(ctx.db, id);
  if (!isEditable(current.status)) {
    throw new ConflictError('Archive and restore this lesson before editing it');
  }
  await updateLessonFields(ctx.db, id, current.status, update);
  if (update.exerciseIds) await replaceLessonExercises(ctx.db, id, update.exerciseIds);
  await recordAudit({
    actorId: ctx.userId,
    action: 'lesson.updated',
    targetType: 'lesson',
    targetId: id,
  });
  return getAdminLesson(ctx.db, id);
}

/** Runs an editorial action. Publishing records the reviewer. Every change is audited. */
export async function transitionLesson(
  ctx: RequestContext,
  id: string,
  action: EditorialAction,
): Promise<AdminLesson> {
  const current = await getAdminLesson(ctx.db, id);
  const status = nextStatus(current.status, action);
  const now = new Date().toISOString();
  await updateLessonRow(
    ctx.db,
    id,
    current.status,
    action === 'publish'
      ? { status, reviewed_by: ctx.userId, reviewed_at: now, published_at: now }
      : { status },
  );
  await recordAudit({
    actorId: ctx.userId,
    action: `lesson.${AUDIT_VERB[action]}`,
    targetType: 'lesson',
    targetId: id,
    metadata: { from: current.status, to: status },
  });
  return getAdminLesson(ctx.db, id);
}

/** Soft delete; published lessons must be archived first. */
export async function deleteLesson(ctx: RequestContext, id: string): Promise<void> {
  const current = await getAdminLesson(ctx.db, id);
  if (!isDeletable(current.status)) {
    throw new ConflictError('Archive this lesson before deleting it');
  }
  await updateLessonRow(ctx.db, id, current.status, { deleted_at: new Date().toISOString() });
  await recordAudit({
    actorId: ctx.userId,
    action: 'lesson.deleted',
    targetType: 'lesson',
    targetId: id,
    metadata: { status: current.status },
  });
}
