import { useEffect, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { useSaveExercise } from '@/features/content/api/content';
import { FormField } from '@/features/content/components/form-field';
import { describedBy } from '@/features/content/lib/form';
import { StepEditor } from '@/features/content/components/step-editor';
import { contentErrorText } from '@/features/content/lib/api-error-text';
import { TYPE_LABEL } from '@/features/content/lib/labels';
import {
  defaultSteps,
  exerciseFormWithStepsSchema,
  fromApiSteps,
  toApiSteps,
} from '@/features/content/lib/steps';
import { EXERCISE_TYPES, type ExerciseForm } from '@/features/content/schemas';
import type { AdminExercise, ExerciseType } from '@/features/content/types';

type ExerciseFormProps = {
  exercise: AdminExercise | undefined;
  editable: boolean;
  onSaved: (exercise: AdminExercise) => void;
  onDirtyChange?: (dirty: boolean) => void;
};

function toForm(exercise: AdminExercise | undefined): ExerciseForm {
  const type: ExerciseType = exercise?.type ?? 'breathing';
  return {
    type,
    slug: exercise?.slug ?? '',
    title: exercise?.title ?? '',
    summary: exercise?.summary ?? '',
    durationMinutes: String(exercise?.durationMinutes ?? 5),
    isDemo: exercise?.isDemo ?? false,
    steps: exercise ? fromApiSteps(exercise) : defaultSteps(type),
  };
}

/** Metadata, DEMO toggle and the step editor. The type can be chosen only when creating. */
export function ExerciseFormView({ exercise, editable, onSaved, onDirtyChange }: ExerciseFormProps) {
  const id = useId();
  const save = useSaveExercise(exercise?.id);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<ExerciseForm>({
    resolver: zodResolver(exerciseFormWithStepsSchema),
    values: toForm(exercise),
  });
  const type = useWatch({ control, name: 'type' });
  const f = (name: string) => `${id}-${name}`;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function submit(values: ExerciseForm) {
    save.mutate(
      {
        type: values.type,
        slug: values.slug,
        title: values.title,
        summary: values.summary,
        durationMinutes: Number(values.durationMinutes),
        isDemo: values.isDemo,
        steps: toApiSteps(values.type, values.steps),
      },
      {
        onSuccess: (saved) => {
          reset(toForm(saved));
          onSaved(saved);
        },
      },
    );
  }

  const typeField = register('type');

  return (
    <form noValidate aria-label="Exercise" onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <fieldset disabled={!editable || save.isPending} className="flex flex-col gap-6">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id={f('title')} label="Title" error={errors.title?.message}>
            <Input
              id={f('title')}
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={describedBy(f('title'), errors.title?.message)}
              {...register('title')}
            />
          </FormField>
          <FormField id={f('slug')} label="Slug" error={errors.slug?.message} hint="Used in the link, e.g. box-breathing">
            <Input
              id={f('slug')}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby={describedBy(f('slug'), errors.slug?.message, true)}
              {...register('slug')}
            />
          </FormField>
          <FormField
            id={f('type')}
            label="Type"
            hint={exercise ? 'The type cannot change after creation.' : 'Changing the type resets the steps.'}
          >
            <NativeSelect
              id={f('type')}
              disabled={exercise !== undefined}
              aria-describedby={`${f('type')}-hint`}
              {...typeField}
              onChange={(event) => {
                void typeField.onChange(event);
                const next = EXERCISE_TYPES.find((t) => t === event.target.value);
                if (next) setValue('steps', defaultSteps(next), { shouldDirty: true });
              }}
            >
              {EXERCISE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField id={f('minutes')} label="Time estimate (minutes)" error={errors.durationMinutes?.message}>
            <Input
              id={f('minutes')}
              inputMode="numeric"
              aria-invalid={errors.durationMinutes ? true : undefined}
              aria-describedby={describedBy(f('minutes'), errors.durationMinutes?.message)}
              {...register('durationMinutes')}
            />
          </FormField>
          <FormField
            id={f('summary')}
            label="Summary"
            error={errors.summary?.message}
            className="flex flex-col gap-2 md:col-span-2"
          >
            <Textarea
              id={f('summary')}
              className="min-h-20"
              aria-invalid={errors.summary ? true : undefined}
              aria-describedby={describedBy(f('summary'), errors.summary?.message)}
              {...register('summary')}
            />
          </FormField>
        </div>

        <label className="flex items-start gap-3 rounded-md border border-border bg-card p-4">
          <input type="checkbox" className="mt-1 size-5 accent-primary" {...register('isDemo')} />
          <span className="flex flex-col gap-1">
            <span className="text-label font-semibold">DEMO content</span>
            <span className="text-body-sm text-muted-foreground">
              Shown with a DEMO badge in the app. Demo content is not clinically reviewed.
            </span>
          </span>
        </label>

        <section aria-labelledby={f('steps-heading')} className="flex flex-col gap-3">
          <h2 id={f('steps-heading')} className="text-h3 font-semibold">
            Steps
          </h2>
          <StepEditor idPrefix={id} type={type} control={control} register={register} errors={errors} />
        </section>
      </fieldset>

      {save.error ? (
        <Alert variant="error">
          <AlertDescription>{contentErrorText(save.error)}</AlertDescription>
        </Alert>
      ) : null}
      {editable ? (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={save.isPending} disabled={exercise !== undefined && !isDirty}>
            {exercise ? 'Save changes' : 'Create draft'}
          </Button>
        </div>
      ) : null}
    </form>
  );
}
