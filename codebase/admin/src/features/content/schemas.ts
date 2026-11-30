import { z } from 'zod';

// API ---------------------------------------------------------------------------

export const CONTENT_STATUSES = ['draft', 'in_review', 'published', 'archived'] as const;
export const EXERCISE_TYPES = ['breathing', 'grounding', 'reflection', 'thought_record'] as const;
export const BREATHING_PHASES = ['inhale', 'hold', 'exhale', 'rest'] as const;
export const THOUGHT_RECORD_FIELDS = [
  'situation',
  'thought',
  'feeling',
  'evidenceFor',
  'evidenceAgainst',
  'balancedThought',
] as const;

export const topicSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  sortOrder: z.number(),
});

const editorialShape = {
  status: z.enum(CONTENT_STATUSES),
  isDemo: z.boolean(),
  reviewedBy: z.uuid().nullable(),
  reviewedAt: z.string().nullable(),
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
};

export const linkedExerciseSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  type: z.string(),
  title: z.string(),
});

/** `GET /admin/lessons/:id` and list rows. */
export const adminLessonSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  topic: z.object({ id: z.uuid(), slug: z.string(), name: z.string() }),
  title: z.string(),
  summary: z.string(),
  bodyMd: z.string(),
  readingMinutes: z.number(),
  exercises: z.array(linkedExerciseSchema),
  ...editorialShape,
});

// Steps per exercise type; mirrors the API so the editor can show errors before saving.
const text = (max: number) => z.string().trim().min(1, 'Required').max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

export const STEPS_SCHEMAS = {
  breathing: z
    .array(
      z.object({
        phase: z.enum(BREATHING_PHASES),
        seconds: z.number().int().min(1, 'At least 1 second').max(20, 'At most 20 seconds'),
        instruction: text(200),
      }),
    )
    .min(2, 'Add at least two phases')
    .max(8, 'At most eight phases'),
  grounding: z
    .array(
      z.object({
        title: text(120),
        instruction: text(500),
        count: z.number().int().min(1).max(10).optional(),
      }),
    )
    .min(1, 'Add at least one step')
    .max(10, 'At most ten steps'),
  reflection: z
    .array(z.object({ prompt: text(300), hint: optionalText(300) }))
    .min(1, 'Add at least one prompt')
    .max(10, 'At most ten prompts'),
  thought_record: z
    .array(
      z.object({
        field: z.enum(THOUGHT_RECORD_FIELDS),
        prompt: text(300),
        hint: optionalText(300),
      }),
    )
    .length(THOUGHT_RECORD_FIELDS.length),
} as const;

export const adminExerciseSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  type: z.enum(EXERCISE_TYPES),
  title: z.string(),
  summary: z.string(),
  durationMinutes: z.number(),
  steps: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
  ...editorialShape,
});

// Forms -------------------------------------------------------------------------

const slug = z
  .string()
  .trim()
  .min(1, 'Required')
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens');

const minutes = z
  .string()
  .trim()
  .regex(/^\d+$/, 'Enter whole minutes')
  .refine((v) => Number(v) >= 1 && Number(v) <= 60, 'Between 1 and 60 minutes');

export const lessonFormSchema = z.object({
  topicId: z.string().min(1, 'Choose a topic'),
  slug,
  title: z.string().trim().min(1, 'Required').max(160),
  summary: z.string().trim().max(500),
  bodyMd: z.string().max(50000),
  readingMinutes: minutes,
  isDemo: z.boolean(),
  exerciseIds: z.array(z.string()).max(10, 'Link at most ten exercises'),
});
export type LessonForm = z.infer<typeof lessonFormSchema>;

/** Every editable step field as text; `toApiSteps` keeps the ones the type uses. */
export const stepFormSchema = z.object({
  phase: z.string(),
  seconds: z.string(),
  instruction: z.string(),
  title: z.string(),
  count: z.string(),
  prompt: z.string(),
  hint: z.string(),
  field: z.string(),
});
export type StepForm = z.infer<typeof stepFormSchema>;

export const exerciseFormSchema = z.object({
  type: z.enum(EXERCISE_TYPES),
  slug,
  title: z.string().trim().min(1, 'Required').max(160),
  summary: z.string().trim().max(500),
  durationMinutes: minutes,
  isDemo: z.boolean(),
  steps: z.array(stepFormSchema),
});
export type ExerciseForm = z.infer<typeof exerciseFormSchema>;
