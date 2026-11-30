import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';
import { CONTENT_STATUSES, EDITORIAL_ACTIONS } from './editorial.js';

export const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens');

/** `?isDemo=true|false` from the query string. */
export const booleanQuerySchema = z.enum(['true', 'false']).transform((v) => v === 'true');

/** Free-text search; trimmed, at most 100 characters. */
export const searchQuerySchema = z.string().trim().min(1).max(100);

export const slugParamsSchema = z.object({ slug: slugSchema });
export type SlugParams = z.infer<typeof slugParamsSchema>;

export const idParamsSchema = z.object({ id: z.uuid() });
export type IdParams = z.infer<typeof idParamsSchema>;

export const editorialActionParamsSchema = z.object({
  id: z.uuid(),
  action: z.enum(EDITORIAL_ACTIONS),
});
export type EditorialActionParams = z.infer<typeof editorialActionParamsSchema>;

// Public --------------------------------------------------------------------

export const listLessonsQuerySchema = z.object({
  /** Topic slug. */
  topic: slugSchema.optional(),
  q: searchQuerySchema.optional(),
  ...paginationQueryShape,
});
export type ListLessonsQuery = z.infer<typeof listLessonsQuerySchema>;

// Admin ---------------------------------------------------------------------

export const adminListLessonsQuerySchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  topicId: z.uuid().optional(),
  isDemo: booleanQuerySchema.optional(),
  q: searchQuerySchema.optional(),
  ...paginationQueryShape,
});
export type AdminListLessonsQuery = z.infer<typeof adminListLessonsQuerySchema>;

const lessonFields = {
  topicId: z.uuid(),
  slug: slugSchema,
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(500),
  bodyMd: z.string().max(50000),
  readingMinutes: z.number().int().min(1).max(60),
  isDemo: z.boolean(),
  exerciseIds: z
    .array(z.uuid())
    .max(10)
    .refine((ids) => new Set(ids).size === ids.length, 'Each exercise can be linked once'),
};

export const createLessonBodySchema = z.object({
  ...lessonFields,
  summary: lessonFields.summary.default(''),
  bodyMd: lessonFields.bodyMd.default(''),
  readingMinutes: lessonFields.readingMinutes.default(3),
  isDemo: lessonFields.isDemo.default(false),
  exerciseIds: lessonFields.exerciseIds.default([]),
});
export type CreateLessonBody = z.infer<typeof createLessonBodySchema>;

export const updateLessonBodySchema = z
  .object(lessonFields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field');
export type UpdateLessonBody = z.infer<typeof updateLessonBodySchema>;
