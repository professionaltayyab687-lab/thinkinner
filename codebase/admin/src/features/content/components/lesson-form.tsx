import { useEffect, useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { useAdminExercises, useSaveLesson, useTopics } from '@/features/content/api/content';
import { ContentStatusBadge } from '@/features/content/components/content-badges';
import { FormField } from '@/features/content/components/form-field';
import { describedBy } from '@/features/content/lib/form';
import { MarkdownPreview } from '@/features/content/components/markdown-preview';
import { contentErrorText } from '@/features/content/lib/api-error-text';
import { TYPE_LABEL } from '@/features/content/lib/labels';
import { lessonFormSchema, type LessonForm } from '@/features/content/schemas';
import type { AdminLesson } from '@/features/content/types';

type LessonFormProps = {
  lesson: AdminLesson | undefined;
  /** False once published or archived; the form is then read-only. */
  editable: boolean;
  onSaved: (lesson: AdminLesson) => void;
  onDirtyChange?: (dirty: boolean) => void;
};

function toForm(lesson: AdminLesson | undefined): LessonForm {
  return {
    topicId: lesson?.topic.id ?? '',
    slug: lesson?.slug ?? '',
    title: lesson?.title ?? '',
    summary: lesson?.summary ?? '',
    bodyMd: lesson?.bodyMd ?? '',
    readingMinutes: String(lesson?.readingMinutes ?? 3),
    isDemo: lesson?.isDemo ?? false,
    exerciseIds: lesson?.exercises.map((e) => e.id) ?? [],
  };
}

/** Metadata, markdown body with preview, linked exercises and the DEMO toggle. */
export function LessonFormView({ lesson, editable, onSaved, onDirtyChange }: LessonFormProps) {
  const id = useId();
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const topics = useTopics();
  const exercises = useAdminExercises({}, undefined);
  const save = useSaveLesson(lesson?.id);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<LessonForm>({
    resolver: zodResolver(lessonFormSchema),
    values: toForm(lesson),
  });

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const bodyMd = useWatch({ control, name: 'bodyMd' });
  const f = (name: string) => `${id}-${name}`;

  function submit(values: LessonForm) {
    save.mutate(
      {
        ...values,
        readingMinutes: Number(values.readingMinutes),
      },
      {
        onSuccess: (saved) => {
          reset(toForm(saved));
          onSaved(saved);
        },
      },
    );
  }

  return (
    <form
      noValidate
      aria-label="Lesson"
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-6"
    >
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
          <FormField
            id={f('slug')}
            label="Slug"
            error={errors.slug?.message}
            hint="Used in the lesson link, e.g. noticing-stress"
          >
            <Input
              id={f('slug')}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby={describedBy(f('slug'), errors.slug?.message, true)}
              {...register('slug')}
            />
          </FormField>
          <FormField id={f('topic')} label="Topic" error={errors.topicId?.message}>
            <NativeSelect
              id={f('topic')}
              aria-invalid={errors.topicId ? true : undefined}
              aria-describedby={describedBy(f('topic'), errors.topicId?.message)}
              {...register('topicId')}
            >
              <option value="">Choose a topic</option>
              {topics.data?.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField id={f('minutes')} label="Reading time (minutes)" error={errors.readingMinutes?.message}>
            <Input
              id={f('minutes')}
              inputMode="numeric"
              aria-invalid={errors.readingMinutes ? true : undefined}
              aria-describedby={describedBy(f('minutes'), errors.readingMinutes?.message)}
              {...register('readingMinutes')}
            />
          </FormField>
          <FormField
            id={f('summary')}
            label="Summary"
            error={errors.summary?.message}
            hint="One or two sentences shown in the lesson list."
            className="flex flex-col gap-2 md:col-span-2"
          >
            <Textarea
              id={f('summary')}
              className="min-h-20"
              aria-invalid={errors.summary ? true : undefined}
              aria-describedby={describedBy(f('summary'), errors.summary?.message, true)}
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

        <section aria-labelledby={f('body-heading')} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id={f('body-heading')} className="text-h3 font-semibold">
              Lesson text
            </h2>
            <div role="tablist" aria-label="Lesson text view" className="flex gap-2">
              <Button
                type="button"
                role="tab"
                aria-selected={tab === 'write'}
                variant={tab === 'write' ? 'secondary' : 'ghost'}
                onClick={() => setTab('write')}
              >
                Write
              </Button>
              <Button
                type="button"
                role="tab"
                aria-selected={tab === 'preview'}
                variant={tab === 'preview' ? 'secondary' : 'ghost'}
                onClick={() => setTab('preview')}
              >
                Preview
              </Button>
            </div>
          </div>
          {tab === 'write' ? (
            <FormField
              id={f('body')}
              label="Markdown"
              error={errors.bodyMd?.message}
              hint="Use # for headings, - for lists, **bold** and *italic*. No HTML."
            >
              <Textarea
                id={f('body')}
                className="min-h-80 font-mono text-body-sm"
                aria-invalid={errors.bodyMd ? true : undefined}
                aria-describedby={describedBy(f('body'), errors.bodyMd?.message, true)}
                {...register('bodyMd')}
              />
            </FormField>
          ) : (
            <div className="rounded-md border border-border bg-card p-6">
              <MarkdownPreview markdown={bodyMd} />
            </div>
          )}
        </section>

        <section aria-labelledby={f('ex-heading')} className="flex flex-col gap-3">
          <h2 id={f('ex-heading')} className="text-h3 font-semibold">
            Linked exercises
          </h2>
          <p className="text-body-sm text-muted-foreground">
            Shown under the lesson, in the order you tick them. Only published exercises appear in
            the app.
          </p>
          <Controller
            control={control}
            name="exerciseIds"
            render={({ field }) => (
              <ul className="flex flex-col gap-2">
                {exercises.data?.data.map((exercise) => {
                  const checked = field.value.includes(exercise.id);
                  return (
                    <li key={exercise.id}>
                      <label className="flex items-center gap-3 rounded-sm border border-border bg-card px-4 py-3">
                        <input
                          type="checkbox"
                          className="size-5 accent-primary"
                          checked={checked}
                          onChange={() =>
                            field.onChange(
                              checked
                                ? field.value.filter((v) => v !== exercise.id)
                                : [...field.value, exercise.id],
                            )
                          }
                        />
                        <span className="flex-1">{exercise.title}</span>
                        <span className="text-caption text-muted-foreground">
                          {TYPE_LABEL[exercise.type]}
                        </span>
                        <ContentStatusBadge status={exercise.status} />
                      </label>
                    </li>
                  );
                })}
                {exercises.data?.data.length === 0 ? (
                  <li className="text-body-sm text-muted-foreground">No exercises yet.</li>
                ) : null}
              </ul>
            )}
          />
          {errors.exerciseIds?.message ? (
            <p className="text-body-sm text-error">{errors.exerciseIds.message}</p>
          ) : null}
        </section>
      </fieldset>

      {save.error ? (
        <Alert variant="error">
          <AlertDescription>{contentErrorText(save.error)}</AlertDescription>
        </Alert>
      ) : null}
      {editable ? (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={save.isPending} disabled={lesson !== undefined && !isDirty}>
            {lesson ? 'Save changes' : 'Create draft'}
          </Button>
        </div>
      ) : null}
    </form>
  );
}
