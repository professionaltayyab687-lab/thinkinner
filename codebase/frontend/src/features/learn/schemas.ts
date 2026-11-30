import { z } from 'zod';

export const topicSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  sortOrder: z.number(),
});

export const lessonSummarySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  topic: z.object({ id: z.uuid(), slug: z.string(), name: z.string() }),
  title: z.string(),
  summary: z.string(),
  readingMinutes: z.number(),
  isDemo: z.boolean(),
  publishedAt: z.string().nullable(),
});

export const linkedExerciseSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  type: z.string(),
  title: z.string(),
  summary: z.string(),
  durationMinutes: z.number(),
  isDemo: z.boolean(),
});

export const lessonSchema = lessonSummarySchema.extend({
  bodyMd: z.string(),
  exercises: z.array(linkedExerciseSchema),
});

export const lessonProgressSchema = z.object({
  lessonId: z.uuid(),
  status: z.enum(['started', 'completed']),
  completedAt: z.string().nullable(),
  updatedAt: z.string(),
});
