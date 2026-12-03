import {
  NotFoundError,
  PrivateEntriesDisabledError,
  UnprocessableError,
} from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { getCheckinTimesSince, getExistingCheckinIds, getLatestCheckin } from '../checkins/index.js';
import {
  type ContentRef,
  assertLessonPublished,
  getPublishedLessonRefs,
  getTopics,
  listLessonPage,
} from '../content/index.js';
import {
  getExercise,
  getPublishedExerciseRefs,
  getPublishedExerciseType,
} from '../exercises/index.js';
import { getOnboardingIntents, isPrivateEntriesEnabled } from '../users/index.js';
import {
  MAX_SUGGESTIONS,
  type SuggestionCandidate,
  buildSuggestionCandidates,
  countSince,
  periodStarts,
} from './progress.journey.js';
import {
  countPrivateEntries,
  deletePrivateEntry,
  findLessonProgress,
  insertActivityEvent,
  insertActivityEventAsService,
  insertExerciseCompletion,
  insertPrivateEntry,
  listActivitySince,
  listExerciseCompletions,
  listLessonProgress,
  listPrivateEntries,
  listRecentActivity,
  upsertLessonProgress,
} from './progress.repository.js';
import type {
  ActivityEventInput,
  ExerciseCompletion,
  ExerciseCompletionSummary,
  Journey,
  JourneyActivity,
  JourneySuggestion,
  PeriodCounts,
  LessonProgress,
  LessonProgressStatus,
  PrivateEntry,
  PrivateEntryInput,
  PrivateEntryKind,
} from './progress.types.js';

// Ownership: every function works on ctx.userId only, through the user-scoped client (RLS).

/** Records a journey event (type, reference, time; never free text). */
export async function recordActivity(ctx: RequestContext, event: ActivityEventInput): Promise<void> {
  await insertActivityEvent(ctx.db, ctx.userId, event);
}

/** Records a journey event for another user (the actor is not the owner). Role-guarded routes only. */
export async function recordActivityForUserAsService(
  userId: string,
  event: ActivityEventInput,
): Promise<void> {
  await insertActivityEventAsService(userId, event);
}

export async function getMyLessonProgress(ctx: RequestContext): Promise<LessonProgress[]> {
  return listLessonProgress(ctx.db, ctx.userId);
}

/**
 * Marks a published lesson started or completed. Completion is never undone by a later
 * `started`, and the `lesson_completed` event is recorded once, on the first completion.
 */
export async function setLessonProgress(
  ctx: RequestContext,
  lessonId: string,
  status: LessonProgressStatus,
): Promise<LessonProgress> {
  await assertLessonPublished(lessonId);
  const current = await findLessonProgress(ctx.db, ctx.userId, lessonId);
  if (current?.status === 'completed') return current;
  if (current && status === 'started') return current;

  const completedAt = status === 'completed' ? new Date().toISOString() : null;
  const progress = await upsertLessonProgress(ctx.db, ctx.userId, lessonId, status, completedAt);
  if (status === 'completed') {
    await recordActivity(ctx, { type: 'lesson_completed', refType: 'lesson', refId: lessonId });
  }
  return progress;
}

export async function completeExercise(
  ctx: RequestContext,
  exerciseId: string,
): Promise<ExerciseCompletion> {
  await getPublishedExerciseType(exerciseId);
  const completion = await insertExerciseCompletion(ctx.db, ctx.userId, exerciseId);
  await recordActivity(ctx, { type: 'exercise_completed', refType: 'exercise', refId: exerciseId });
  return completion;
}

/** One summary per exercise the caller has completed, most recent first. */
export async function getMyExerciseCompletions(
  ctx: RequestContext,
): Promise<ExerciseCompletionSummary[]> {
  const rows = await listExerciseCompletions(ctx.db, ctx.userId);
  const byExercise = new Map<string, ExerciseCompletionSummary>();
  for (const row of rows) {
    const summary = byExercise.get(row.exerciseId);
    if (summary) {
      summary.count += 1;
    } else {
      byExercise.set(row.exerciseId, {
        exerciseId: row.exerciseId,
        count: 1,
        lastCompletedAt: row.completedAt,
      });
    }
  }
  return [...byExercise.values()];
}

/** Which entry kind each exercise type saves; other types save nothing. */
const KIND_FOR_TYPE: Record<string, PrivateEntryKind | undefined> = {
  reflection: 'reflection',
  thought_record: 'thought_record',
};

/**
 * Saves a reflection or thought record. Only with the caller's opt-in (422
 * PRIVATE_ENTRIES_DISABLED otherwise); RLS enforces the same rule.
 */
export async function createPrivateEntry(
  ctx: RequestContext,
  input: PrivateEntryInput,
): Promise<PrivateEntry> {
  if (!(await isPrivateEntriesEnabled(ctx))) throw new PrivateEntriesDisabledError();
  if (input.exerciseId) {
    const type = await getPublishedExerciseType(input.exerciseId);
    if (KIND_FOR_TYPE[type] !== input.kind) {
      throw new UnprocessableError('This exercise does not save this kind of entry');
    }
  }
  return insertPrivateEntry(ctx.db, ctx.userId, input);
}

export async function listPrivateEntryPage(
  ctx: RequestContext,
  filters: { kind?: PrivateEntryKind | undefined },
  page: PageRequest,
): Promise<{ items: PrivateEntry[]; nextCursor: string | null }> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listPrivateEntries(ctx.db, ctx.userId, filters, { limit: page.limit, after });
  return toPage(rows, page.limit, (row) => ({ at: row.createdAt, id: row.id }));
}

/** Deleting is always allowed, even after saving was turned off. */
export async function removePrivateEntry(ctx: RequestContext, id: string): Promise<void> {
  await deletePrivateEntry(ctx.db, ctx.userId, id);
}

// My Journey ------------------------------------------------------------------

const RECENT_ACTIVITY_LIMIT = 10;

/**
 * The caller's journey: counts for this week and month, recent activity with titles, how many
 * private entries are saved, and up to three explainable suggestions. Descriptive only.
 */
export async function getJourney(ctx: RequestContext, now = new Date()): Promise<Journey> {
  const { weekStart, monthStart } = periodStarts(now);
  // The week can start in the previous month, so fetch from whichever is earlier.
  const since = new Date(Math.min(weekStart.getTime(), monthStart.getTime())).toISOString();

  const [events, checkinTimes, recentActivity, privateEntriesCount, suggestions] =
    await Promise.all([
      listActivitySince(ctx.db, ctx.userId, since, ['lesson_completed', 'exercise_completed']),
      // Check-ins are counted from their own table, so a deleted check-in no longer counts.
      getCheckinTimesSince(ctx, since),
      getRecentActivity(ctx),
      countPrivateEntries(ctx.db, ctx.userId),
      getSuggestions(ctx),
    ]);

  const lessonTimes = events.filter((e) => e.type === 'lesson_completed').map((e) => e.createdAt);
  const exerciseTimes = events
    .filter((e) => e.type === 'exercise_completed')
    .map((e) => e.createdAt);
  const countsFor = (start: Date): PeriodCounts => ({
    since: start.toISOString(),
    lessonsCompleted: countSince(lessonTimes, start),
    exercisesPractised: countSince(exerciseTimes, start),
    checkins: countSince(checkinTimes, start),
  });

  return {
    week: countsFor(weekStart),
    month: countsFor(monthStart),
    recentActivity,
    privateEntriesCount,
    suggestions,
  };
}

/**
 * The last events with titles. Events of deleted check-ins are left out (activity events are
 * append-only, so they stay in the table), which is why a few extra are fetched.
 */
async function getRecentActivity(ctx: RequestContext): Promise<JourneyActivity[]> {
  const events = await listRecentActivity(ctx.db, ctx.userId, RECENT_ACTIVITY_LIMIT * 2);
  const idsOf = (refType: string): string[] => [
    ...new Set(events.filter((e) => e.refType === refType).map((e) => e.refId)),
  ];
  const [existingCheckins, lessons, exercises] = await Promise.all([
    getExistingCheckinIds(ctx, idsOf('checkin')),
    getPublishedLessonRefs(idsOf('lesson')),
    getPublishedExerciseRefs(idsOf('exercise')),
  ]);
  const refs = new Map<string, ContentRef>([...lessons, ...exercises].map((r) => [r.id, r]));

  return events
    .filter((e) => e.refType !== 'checkin' || existingCheckins.has(e.refId))
    .slice(0, RECENT_ACTIVITY_LIMIT)
    .map((e) => {
      const ref = e.refType === 'checkin' ? undefined : refs.get(e.refId);
      return {
        id: e.id,
        type: e.type,
        refId: e.refId,
        slug: ref?.slug ?? null,
        title: ref?.title ?? null,
        createdAt: e.createdAt,
      };
    });
}

/** Runs the rules in `progress.journey.ts` and looks each candidate up in the live catalogue. */
async function getSuggestions(ctx: RequestContext): Promise<JourneySuggestion[]> {
  const [latest, intents] = await Promise.all([getLatestCheckin(ctx), getOnboardingIntents(ctx)]);
  const candidates = buildSuggestionCandidates({
    latestCheckinTags: latest?.tags ?? [],
    intents,
  });

  const suggestions: JourneySuggestion[] = [];
  for (const candidate of candidates) {
    if (suggestions.length >= MAX_SUGGESTIONS) break;
    const resolved = await resolveCandidate(ctx, candidate);
    if (resolved) suggestions.push(resolved);
  }
  return suggestions;
}

/** Null when the content behind a candidate is missing or not published. */
async function resolveCandidate(
  ctx: RequestContext,
  candidate: SuggestionCandidate,
): Promise<JourneySuggestion | null> {
  const why = { reason: candidate.reason, basis: candidate.basis };

  if (candidate.target === 'exercise') {
    try {
      const e = await getExercise(candidate.slug);
      return { kind: 'exercise', id: e.id, slug: e.slug, title: e.title, ...why };
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  }

  const topic = (await getTopics()).find((t) => t.slug === candidate.slug);
  if (!topic) return null;
  if (candidate.target === 'topic_lesson') {
    const [lessons, progress] = await Promise.all([
      listLessonPage({ topic: topic.slug }, { limit: 50 }),
      getMyLessonProgress(ctx),
    ]);
    const completed = new Set(
      progress.filter((p) => p.status === 'completed').map((p) => p.lessonId),
    );
    const next = lessons.items.find((l) => !completed.has(l.id));
    if (next) return { kind: 'lesson', id: next.id, slug: next.slug, title: next.title, ...why };
  }
  return { kind: 'topic', id: topic.id, slug: topic.slug, title: topic.name, ...why };
}
