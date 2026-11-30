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

export type ActivityEventType = 'lesson_completed' | 'exercise_completed';

export type ActivityEventInput = {
  type: ActivityEventType;
  refType: 'lesson' | 'exercise';
  refId: string;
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
