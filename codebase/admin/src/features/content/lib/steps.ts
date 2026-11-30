import {
  exerciseFormSchema,
  STEPS_SCHEMAS,
  THOUGHT_RECORD_FIELDS,
  type StepForm,
} from '@/features/content/schemas';
import type { AdminExercise, ApiStep, ExerciseType } from '@/features/content/types';

export const EMPTY_STEP: StepForm = {
  phase: 'inhale',
  seconds: '4',
  instruction: '',
  title: '',
  count: '',
  prompt: '',
  hint: '',
  field: '',
};

/** Starting steps when an admin picks a type for a new exercise. */
export function defaultSteps(type: ExerciseType): StepForm[] {
  switch (type) {
    case 'breathing':
      return [
        { ...EMPTY_STEP, phase: 'inhale', seconds: '4' },
        { ...EMPTY_STEP, phase: 'exhale', seconds: '6' },
      ];
    case 'thought_record':
      return THOUGHT_RECORD_FIELDS.map((field) => ({ ...EMPTY_STEP, field }));
    case 'grounding':
    case 'reflection':
      return [{ ...EMPTY_STEP }];
  }
}

function str(value: string | number | undefined): string {
  return value === undefined ? '' : String(value);
}

export function fromApiSteps(exercise: Pick<AdminExercise, 'steps'>): StepForm[] {
  return exercise.steps.map((step) => ({
    phase: str(step.phase) || EMPTY_STEP.phase,
    seconds: str(step.seconds),
    instruction: str(step.instruction),
    title: str(step.title),
    count: str(step.count),
    prompt: str(step.prompt),
    hint: str(step.hint),
    field: str(step.field),
  }));
}

function toNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

/** Keeps the fields this type uses; numbers are converted, empty optional fields dropped. */
export function toApiSteps(type: ExerciseType, steps: StepForm[]): ApiStep[] {
  return steps.map((s): ApiStep => {
    switch (type) {
      case 'breathing':
        return { phase: s.phase, seconds: toNumber(s.seconds), instruction: s.instruction.trim() };
      case 'grounding': {
        const step: ApiStep = { title: s.title.trim(), instruction: s.instruction.trim() };
        if (s.count.trim() !== '') step.count = toNumber(s.count);
        return step;
      }
      case 'reflection':
      case 'thought_record': {
        const step: ApiStep =
          type === 'thought_record' ? { field: s.field, prompt: s.prompt.trim() } : { prompt: s.prompt.trim() };
        if (s.hint.trim() !== '') step.hint = s.hint.trim();
        return step;
      }
    }
  });
}

/** The exercise form, with steps checked against the rules for the chosen type. */
export const exerciseFormWithStepsSchema = exerciseFormSchema.superRefine((form, ctx) => {
  const result = STEPS_SCHEMAS[form.type].safeParse(toApiSteps(form.type, form.steps));
  if (result.success) return;
  for (const issue of result.error.issues) {
    const [index, key] = issue.path;
    const message =
      issue.code === 'invalid_type' && key !== undefined ? 'Enter a number' : issue.message;
    ctx.addIssue({
      code: 'custom',
      message,
      path:
        typeof index === 'number' && typeof key === 'string' ? ['steps', index, key] : ['steps'],
    });
  }
});
