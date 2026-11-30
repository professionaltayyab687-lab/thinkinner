import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';

export const lessonIdParamsSchema = z.object({ lessonId: z.uuid() });
export type LessonIdParams = z.infer<typeof lessonIdParamsSchema>;

export const exerciseIdParamsSchema = z.object({ exerciseId: z.uuid() });
export type ExerciseIdParams = z.infer<typeof exerciseIdParamsSchema>;

export const entryIdParamsSchema = z.object({ id: z.uuid() });
export type EntryIdParams = z.infer<typeof entryIdParamsSchema>;

export const lessonProgressBodySchema = z.object({ status: z.enum(['started', 'completed']) });
export type LessonProgressBody = z.infer<typeof lessonProgressBodySchema>;

const answer = z.string().trim().max(2000);

export const reflectionContentSchema = z.object({
  answers: z
    .array(z.object({ prompt: z.string().trim().min(1).max(300), answer }))
    .min(1)
    .max(10)
    .refine((answers) => answers.some((a) => a.answer.length > 0), 'Write at least one answer'),
});

export const thoughtRecordContentSchema = z
  .object({
    situation: answer,
    thought: answer,
    feeling: answer,
    evidenceFor: answer,
    evidenceAgainst: answer,
    balancedThought: answer,
  })
  .refine((c) => Object.values(c).some((v) => v.length > 0), 'Write at least one answer');

export const createPrivateEntryBodySchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('reflection'),
    exerciseId: z.uuid().optional(),
    content: reflectionContentSchema,
  }),
  z.object({
    kind: z.literal('thought_record'),
    exerciseId: z.uuid().optional(),
    content: thoughtRecordContentSchema,
  }),
]);
export type CreatePrivateEntryBody = z.infer<typeof createPrivateEntryBodySchema>;

export const listPrivateEntriesQuerySchema = z.object({
  kind: z.enum(['reflection', 'thought_record']).optional(),
  ...paginationQueryShape,
});
export type ListPrivateEntriesQuery = z.infer<typeof listPrivateEntriesQuerySchema>;
