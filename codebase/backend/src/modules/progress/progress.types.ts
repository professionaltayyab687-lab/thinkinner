import type { ThoughtRecordField } from '../exercises/index.js';

export type LessonProgressStatus = 'started' | 'completed';

export type LessonProgress = {
  lessonId: string;
  status: LessonProgressStatus;
  completedAt: string | null;
  updatedAt: string;
};

export type ExerciseCompletion = {
  id: string;
  exerciseId: string;
  completedAt: string;
};

/** Per exercise: how often the caller completed it, and when last. */
export type ExerciseCompletionSummary = {
  exerciseId: string;
  count: number;
  lastCompletedAt: string;
};

/** Values of the activity_events check constraints. Keep both in sync. */
export const ACTIVITY_EVENT_TYPES = [
  'lesson_completed',
  'exercise_completed',
  'checkin_completed',
  'booking_requested',
  'booking_confirmed',
] as const;
export type ActivityEventType = (typeof ACTIVITY_EVENT_TYPES)[number];

/** Events shown in the journey's recent activity (booking events are not shown there yet). */
export const JOURNEY_EVENT_TYPES = [
  'lesson_completed',
  'exercise_completed',
  'checkin_completed',
] as const satisfies readonly ActivityEventType[];

export const ACTIVITY_REF_TYPES = ['lesson', 'exercise', 'checkin', 'booking_request'] as const;
export type ActivityRefType = (typeof ACTIVITY_REF_TYPES)[number];

export type ActivityEventInput = {
  type: ActivityEventType;
  refType: ActivityRefType;
  refId: string;
};

export type ActivityEvent = ActivityEventInput & { id: string; createdAt: string };

/** Counts for one period; descriptive only (no scores, no streaks). */
export type PeriodCounts = {
  /** Start of the period (UTC instant of local midnight, Pakistan time). */
  since: string;
  lessonsCompleted: number;
  exercisesPractised: number;
  checkins: number;
};

/** A recent event with the title of what it refers to (null for check-ins or removed content). */
export type JourneyActivity = {
  id: string;
  type: ActivityEventType;
  refId: string;
  slug: string | null;
  title: string | null;
  createdAt: string;
};

export type JourneySuggestion = {
  kind: 'lesson' | 'exercise' | 'topic';
  id: string;
  slug: string;
  title: string;
  /** Which rule produced it (see `progress.journey.ts`). */
  reason: 'checkin_tag' | 'intent' | 'default';
  /** The check-in tag or onboarding intent behind it; null for the default. */
  basis: string | null;
};

export type Journey = {
  week: PeriodCounts;
  month: PeriodCounts;
  recentActivity: JourneyActivity[];
  privateEntriesCount: number;
  suggestions: JourneySuggestion[];
};

export type ReflectionContent = { answers: { prompt: string; answer: string }[] };
export type ThoughtRecordContent = Record<ThoughtRecordField, string>;

/** SENSITIVE: never log, audit or send anywhere except back to its owner. */
export type PrivateEntry =
  | {
      id: string;
      kind: 'reflection';
      exerciseId: string | null;
      content: ReflectionContent;
      createdAt: string;
    }
  | {
      id: string;
      kind: 'thought_record';
      exerciseId: string | null;
      content: ThoughtRecordContent;
      createdAt: string;
    };

export type PrivateEntryInput =
  | { kind: 'reflection'; exerciseId?: string | undefined; content: ReflectionContent }
  | { kind: 'thought_record'; exerciseId?: string | undefined; content: ThoughtRecordContent };

export type PrivateEntryKind = PrivateEntry['kind'];
