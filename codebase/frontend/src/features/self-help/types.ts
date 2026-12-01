import type { z } from 'zod';

import type {
  breathingStepSchema,
  completionSummarySchema,
  EXERCISE_TYPES,
  exerciseSchema,
  groundingStepSchema,
  privateEntryDetailSchema,
  reflectionStepSchema,
  THOUGHT_RECORD_FIELDS,
  thoughtRecordStepSchema,
} from '@/features/self-help/schemas';

export type ExerciseType = (typeof EXERCISE_TYPES)[number];
export type Exercise = z.infer<typeof exerciseSchema>;
export type BreathingStep = z.infer<typeof breathingStepSchema>;
export type GroundingStep = z.infer<typeof groundingStepSchema>;
export type ReflectionStep = z.infer<typeof reflectionStepSchema>;
export type ThoughtRecordStep = z.infer<typeof thoughtRecordStepSchema>;
export type ThoughtRecordField = (typeof THOUGHT_RECORD_FIELDS)[number];
export type PrivateEntryDetail = z.infer<typeof privateEntryDetailSchema>;
export type CompletionSummary = z.infer<typeof completionSummarySchema>;

/** SENSITIVE: sent only when the user chose to save it with private notes on. */
export type PrivateEntryInput =
  | {
      kind: 'reflection';
      exerciseId: string;
      content: { answers: { prompt: string; answer: string }[] };
    }
  | {
      kind: 'thought_record';
      exerciseId: string;
      content: Record<ThoughtRecordField, string>;
    };
