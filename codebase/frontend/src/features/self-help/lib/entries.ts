import { THOUGHT_RECORD_FIELDS } from '@/features/self-help/schemas';
import type { Exercise, PrivateEntryInput, ThoughtRecordField } from '@/features/self-help/types';

export type WritingExercise = Extract<Exercise, { type: 'reflection' | 'thought_record' }>;

export type WritingPrompt = {
  key: string;
  prompt: string;
  hint: string | undefined;
  /** Thought record field, shown as the screen's overline. */
  field: ThoughtRecordField | undefined;
};

/** One screen per prompt; thought records follow the fixed field order. */
export function writingPrompts(exercise: WritingExercise): WritingPrompt[] {
  if (exercise.type === 'reflection') {
    return exercise.steps.map((step, index) => ({
      key: String(index),
      prompt: step.prompt,
      hint: step.hint,
      field: undefined,
    }));
  }
  return THOUGHT_RECORD_FIELDS.flatMap((field) => {
    const step = exercise.steps.find((s) => s.field === field);
    return step ? [{ key: field, prompt: step.prompt, hint: step.hint, field }] : [];
  });
}

export function hasAnyAnswer(answers: Record<string, string>): boolean {
  return Object.values(answers).some((a) => a.trim().length > 0);
}

/** The entry to save, built only when the user chose to save. Answers are trimmed. */
export function buildPrivateEntry(
  exercise: WritingExercise,
  prompts: WritingPrompt[],
  answers: Record<string, string>,
): PrivateEntryInput {
  const answerFor = (key: string) => (answers[key] ?? '').trim().slice(0, 2000);
  if (exercise.type === 'reflection') {
    return {
      kind: 'reflection',
      exerciseId: exercise.id,
      content: {
        answers: prompts.map((p) => ({ prompt: p.prompt.slice(0, 300), answer: answerFor(p.key) })),
      },
    };
  }
  const content: Record<ThoughtRecordField, string> = {
    situation: answerFor('situation'),
    thought: answerFor('thought'),
    feeling: answerFor('feeling'),
    evidenceFor: answerFor('evidenceFor'),
    evidenceAgainst: answerFor('evidenceAgainst'),
    balancedThought: answerFor('balancedThought'),
  };
  return { kind: 'thought_record', exerciseId: exercise.id, content };
}
