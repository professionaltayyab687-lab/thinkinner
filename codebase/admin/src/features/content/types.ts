import type { z } from 'zod';

import type {
  adminExerciseSchema,
  adminLessonSchema,
  CONTENT_STATUSES,
  EXERCISE_TYPES,
  topicSchema,
} from '@/features/content/schemas';

export type ContentStatus = (typeof CONTENT_STATUSES)[number];
export type ExerciseType = (typeof EXERCISE_TYPES)[number];
export type EditorialAction = 'submit' | 'publish' | 'archive' | 'restore';

export type Topic = z.infer<typeof topicSchema>;
export type AdminLesson = z.infer<typeof adminLessonSchema>;
export type AdminExercise = z.infer<typeof adminExerciseSchema>;

export type ApiStep = Record<string, string | number>;

export type LessonPayload = {
  topicId: string;
  slug: string;
  title: string;
  summary: string;
  bodyMd: string;
  readingMinutes: number;
  isDemo: boolean;
  exerciseIds: string[];
};

export type ExercisePayload = {
  type: ExerciseType;
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  isDemo: boolean;
  steps: ApiStep[];
};

/** List filters as sent to the API. */
export type ContentFilters = {
  status?: ContentStatus | undefined;
  topicId?: string | undefined;
  type?: ExerciseType | undefined;
  isDemo?: boolean | undefined;
  q?: string | undefined;
};
