import { z } from 'zod';

/** Exercise types (content migration check constraint). */
export const EXERCISE_TYPES = ['breathing', 'grounding', 'reflection', 'thought_record'] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

/** One phase of a breathing cycle; the app repeats the cycle for the chosen duration. */
export const breathingStepSchema = z.object({
  phase: z.enum(['inhale', 'hold', 'exhale', 'rest']),
  seconds: z.number().int().min(1).max(20),
  instruction: text(200),
});

/** One screen of a grounding exercise, e.g. "Notice five things you can see" (count 5). */
export const groundingStepSchema = z.object({
  title: text(120),
  instruction: text(500),
  count: z.number().int().min(1).max(10).optional(),
});

export const reflectionStepSchema = z.object({
  prompt: text(300),
  hint: optionalText(300),
});

/** Fields of a thought record, in the order they are asked. */
export const THOUGHT_RECORD_FIELDS = [
  'situation',
  'thought',
  'feeling',
  'evidenceFor',
  'evidenceAgainst',
  'balancedThought',
] as const;
export type ThoughtRecordField = (typeof THOUGHT_RECORD_FIELDS)[number];

export const thoughtRecordStepSchema = z.object({
  field: z.enum(THOUGHT_RECORD_FIELDS),
  prompt: text(300),
  hint: optionalText(300),
});

/** Steps per exercise type. Validated on every admin write; the database only checks "array". */
export const STEPS_SCHEMAS = {
  breathing: z.array(breathingStepSchema).min(2).max(8),
  grounding: z.array(groundingStepSchema).min(1).max(10),
  reflection: z.array(reflectionStepSchema).min(1).max(10),
  thought_record: z
    .array(thoughtRecordStepSchema)
    .length(THOUGHT_RECORD_FIELDS.length)
    .refine(
      (steps) => new Set(steps.map((s) => s.field)).size === THOUGHT_RECORD_FIELDS.length,
      'Ask each thought record field exactly once',
    ),
} satisfies Record<ExerciseType, z.ZodType>;

export type ExerciseSteps = z.infer<(typeof STEPS_SCHEMAS)[ExerciseType]>;
