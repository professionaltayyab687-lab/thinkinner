import { z } from 'zod';

export const EXERCISE_TYPES = ['breathing', 'grounding', 'reflection', 'thought_record'] as const;

export const THOUGHT_RECORD_FIELDS = [
  'situation',
  'thought',
  'feeling',
  'evidenceFor',
  'evidenceAgainst',
  'balancedThought',
] as const;

export const breathingStepSchema = z.object({
  phase: z.enum(['inhale', 'hold', 'exhale', 'rest']),
  seconds: z.number().int().min(1),
  instruction: z.string(),
});

export const groundingStepSchema = z.object({
  title: z.string(),
  instruction: z.string(),
  count: z.number().int().optional(),
});

export const reflectionStepSchema = z.object({
  prompt: z.string(),
  hint: z.string().optional(),
});

export const thoughtRecordStepSchema = z.object({
  field: z.enum(THOUGHT_RECORD_FIELDS),
  prompt: z.string(),
  hint: z.string().optional(),
});

const base = {
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  durationMinutes: z.number(),
  isDemo: z.boolean(),
  publishedAt: z.string().nullable(),
};

/** `GET /exercises/:slug`; `steps` are shaped by `type`. */
export const exerciseSchema = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('breathing'), steps: z.array(breathingStepSchema) }),
  z.object({ ...base, type: z.literal('grounding'), steps: z.array(groundingStepSchema) }),
  z.object({ ...base, type: z.literal('reflection'), steps: z.array(reflectionStepSchema) }),
  z.object({ ...base, type: z.literal('thought_record'), steps: z.array(thoughtRecordStepSchema) }),
]);

export const completionSummarySchema = z.object({
  exerciseId: z.uuid(),
  count: z.number(),
  lastCompletedAt: z.string(),
});

export const exerciseCompletionSchema = z.object({
  id: z.uuid(),
  exerciseId: z.uuid(),
  completedAt: z.string(),
});

export const privateEntrySchema = z.object({
  id: z.uuid(),
  kind: z.enum(['reflection', 'thought_record']),
  exerciseId: z.uuid().nullable(),
  createdAt: z.string(),
});

const entryBase = {
  id: z.uuid(),
  exerciseId: z.uuid().nullable(),
  createdAt: z.string(),
};

/** A saved entry with its content (`GET /me/private-entries` item). SENSITIVE: never log it. */
export const privateEntryDetailSchema = z.discriminatedUnion('kind', [
  z.object({
    ...entryBase,
    kind: z.literal('reflection'),
    content: z.object({ answers: z.array(z.object({ prompt: z.string(), answer: z.string() })) }),
  }),
  z.object({
    ...entryBase,
    kind: z.literal('thought_record'),
    content: z.object({
      situation: z.string(),
      thought: z.string(),
      feeling: z.string(),
      evidenceFor: z.string(),
      evidenceAgainst: z.string(),
      balancedThought: z.string(),
    }),
  }),
]);
