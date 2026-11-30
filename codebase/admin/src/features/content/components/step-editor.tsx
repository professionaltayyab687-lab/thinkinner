import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/features/content/components/form-field';
import { describedBy } from '@/features/content/lib/form';
import { PHASE_LABEL, THOUGHT_FIELD_LABEL } from '@/features/content/lib/labels';
import { EMPTY_STEP } from '@/features/content/lib/steps';
import { BREATHING_PHASES, type ExerciseForm, type StepForm } from '@/features/content/schemas';
import type { ExerciseType } from '@/features/content/types';

type StepEditorProps = {
  idPrefix: string;
  type: ExerciseType;
  control: Control<ExerciseForm>;
  register: UseFormRegister<ExerciseForm>;
  errors: FieldErrors<ExerciseForm>;
};

const MAX_STEPS: Record<ExerciseType, number> = {
  breathing: 8,
  grounding: 10,
  reflection: 10,
  thought_record: 6,
};

const STEP_NOUN: Record<ExerciseType, string> = {
  breathing: 'phase',
  grounding: 'step',
  reflection: 'prompt',
  thought_record: 'field',
};

/** Edits the steps of an exercise; the fields shown depend on the type. */
export function StepEditor({ idPrefix, type, control, register, errors }: StepEditorProps) {
  const { fields, append, remove, move } = useFieldArray({ control, name: 'steps' });
  const fixed = type === 'thought_record';
  const noun = STEP_NOUN[type];
  const rootError = errors.steps?.root?.message ?? errors.steps?.message;

  function fieldError(index: number, key: keyof StepForm): string | undefined {
    return errors.steps?.[index]?.[key]?.message;
  }

  function textField(index: number, key: keyof StepForm, label: string, multiline = false) {
    const fieldId = `${idPrefix}-step-${index}-${key}`;
    const error = fieldError(index, key);
    const props = {
      id: fieldId,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': describedBy(fieldId, error),
      ...register(`steps.${index}.${key}`),
    };
    return (
      <FormField id={fieldId} label={label} error={error}>
        {multiline ? <Textarea className="min-h-20" {...props} /> : <Input {...props} />}
      </FormField>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-4">
        {fields.map((field, index) => (
          <li key={field.id} className="flex flex-col gap-4 rounded-md border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-h4 font-semibold">
                {fixed
                  ? (THOUGHT_FIELD_LABEL[field.field] ?? field.field)
                  : `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${index + 1}`}
              </h3>
              {fixed ? null : (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${noun} ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUpIcon aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${noun} ${index + 1} down`}
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDownIcon aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${noun} ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2Icon aria-hidden />
                  </Button>
                </div>
              )}
            </div>

            {type === 'breathing' ? (
              <div className="grid gap-4 md:grid-cols-3">
                <FormField id={`${idPrefix}-step-${index}-phase`} label="Phase">
                  <NativeSelect id={`${idPrefix}-step-${index}-phase`} {...register(`steps.${index}.phase`)}>
                    {BREATHING_PHASES.map((phase) => (
                      <option key={phase} value={phase}>
                        {PHASE_LABEL[phase]}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                {textField(index, 'seconds', 'Seconds')}
                {textField(index, 'instruction', 'Instruction')}
              </div>
            ) : null}

            {type === 'grounding' ? (
              <div className="grid gap-4 md:grid-cols-2">
                {textField(index, 'title', 'Title')}
                {textField(index, 'count', 'How many (optional)')}
                <div className="md:col-span-2">{textField(index, 'instruction', 'Instruction', true)}</div>
              </div>
            ) : null}

            {type === 'reflection' || type === 'thought_record' ? (
              <div className="grid gap-4 md:grid-cols-2">
                {textField(index, 'prompt', 'Prompt')}
                {textField(index, 'hint', 'Hint (optional)')}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      {rootError ? <p className="text-body-sm text-error">{rootError}</p> : null}
      {fixed ? null : (
        <div>
          <Button
            type="button"
            variant="secondary"
            disabled={fields.length >= MAX_STEPS[type]}
            onClick={() => append({ ...EMPTY_STEP, phase: 'hold' })}
          >
            <PlusIcon aria-hidden />
            Add {noun}
          </Button>
        </div>
      )}
    </div>
  );
}
