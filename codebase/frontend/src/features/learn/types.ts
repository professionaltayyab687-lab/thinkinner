import type { z } from 'zod';

import type {
  lessonProgressSchema,
  lessonSchema,
  lessonSummarySchema,
  linkedExerciseSchema,
  topicSchema,
} from '@/features/learn/schemas';

export type Topic = z.infer<typeof topicSchema>;
export type LessonSummary = z.infer<typeof lessonSummarySchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type LinkedExercise = z.infer<typeof linkedExerciseSchema>;
export type LessonProgress = z.infer<typeof lessonProgressSchema>;
