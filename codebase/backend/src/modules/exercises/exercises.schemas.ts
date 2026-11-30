import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';
import {
  CONTENT_STATUSES,
  booleanQuerySchema,
  searchQuerySchema,
  slugSchema,
} from '../content/index.js';
import { EXERCISE_TYPES, STEPS_SCHEMAS } from './exercises.steps.js';

export const exerciseIdParamsSchema = z.object({ exerciseId: z.uuid() });
export type ExerciseIdParams = z.infer<typeof exerciseIdParamsSchema>;

export const listExercisesQuerySchema = z.object({
  type: z.enum(EXERCISE_TYPES).optional(),
  ...paginationQueryShape,
});
export type ListExercisesQuery = z.infer<typeof listExercisesQuerySchema>;

export const adminListExercisesQuerySchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  type: z.enum(EXERCISE_TYPES).optional(),
  isDemo: booleanQuerySchema.optional(),
  q: searchQuerySchema.optional(),
  ...paginationQueryShape,
});
export type AdminListExercisesQuery = z.infer<typeof adminListExercisesQuerySchema>;

const exerciseFields = {
  slug: slugSchema,
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(500),
  durationMinutes: z.number().int().min(1).max(60),
  isDemo: z.boolean(),
};

/** Steps are checked against the schema for the exercise type. */
export const createExerciseBodySchema = z
  .object({
    ...exerciseFields,
    type: z.enum(EXERCISE_TYPES),
    summary: exerciseFields.summary.default(''),
    durationMinutes: exerciseFields.durationMinutes.default(5),
    isDemo: exerciseFields.isDemo.default(false),
    steps: z.array(z.unknown()).max(20),
  })
  .transform((body, ctx) => {
    const steps = STEPS_SCHEMAS[body.type].safeParse(body.steps);
    if (!steps.success) {
      for (const issue of steps.error.issues) {
        ctx.addIssue({ code: 'custom', message: issue.message, path: ['steps', ...issue.path] });
      }
      return z.NEVER;
    }
    return { ...body, steps: steps.data };
  });
export type CreateExerciseBody = z.infer<typeof createExerciseBodySchema>;

/** `steps` are checked against the stored type by the service. `type` cannot change. */
export const updateExerciseBodySchema = z
  .object({ ...exerciseFields, steps: z.array(z.unknown()).max(20) })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field');
export type UpdateExerciseBody = z.infer<typeof updateExerciseBodySchema>;
