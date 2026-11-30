'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { LockIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSavePrivateEntry } from '@/features/self-help/api/progress';
import { StepNav } from '@/features/self-help/components/step-nav';
import {
  buildPrivateEntry,
  hasAnyAnswer,
  writingPrompts,
  type WritingExercise as WritingExerciseData,
} from '@/features/self-help/lib/entries';
import { nextStep, previousStep, startSteps } from '@/features/self-help/lib/steps';

type WritingExerciseProps = {
  exercise: WritingExerciseData;
  /** The user's "save private notes" setting; undefined while it loads (treated as off). */
  savePrivateEntries: boolean | undefined;
  onFinish: () => void;
};

/**
 * Reflection and thought record: one prompt per screen. Writing stays in this component; it is
 * sent to the API only if private notes are on and the user presses Save.
 */
export function WritingExercise({ exercise, savePrivateEntries, onFinish }: WritingExerciseProps) {
  const t = useTranslations('tools');
  const id = useId();
  const prompts = writingPrompts(exercise);
  const [state, setState] = useState(() => startSteps(prompts.length));
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const save = useSavePrivateEntry();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prompt = prompts[state.index];
  const canSave = savePrivateEntries === true;

  useEffect(() => {
    if (state.index > 0 || state.done) headingRef.current?.focus();
  }, [state.index, state.done]);

  if (state.done) {
    return (
      <div className="flex flex-col gap-6">
        {canSave ? (
          <section className="flex flex-col items-start gap-4 rounded-md bg-card p-4 shadow-card md:p-5 lg:p-6">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="flex items-center gap-2 text-h3 font-semibold text-heading outline-none lg:text-h3-desktop"
            >
              <LockIcon className="size-5 text-primary" aria-hidden="true" />
              {t('writing.saveTitle')}
            </h2>
            <p className="text-body text-muted-foreground">{t('writing.saveDescription')}</p>
            {save.isSuccess ? (
              <p className="text-body font-semibold text-success" role="status">
                {t('writing.saved')}
              </p>
            ) : null}
            {save.isError ? (
              <Alert variant="error" role="alert">
                <AlertDescription>{t('errors.save')}</AlertDescription>
              </Alert>
            ) : null}
            {!hasAnyAnswer(answers) ? (
              <p className="text-body-sm text-muted-foreground">{t('writing.nothingToSave')}</p>
            ) : null}
            <div className="flex flex-wrap gap-3">
              {save.isSuccess ? (
                <Button onClick={onFinish}>{t('runner.finish')}</Button>
              ) : (
                <>
                  <Button
                    onClick={() => save.mutate(buildPrivateEntry(exercise, prompts, answers))}
                    loading={save.isPending}
                    disabled={!hasAnyAnswer(answers)}
                  >
                    {t('writing.save')}
                  </Button>
                  <Button variant="secondary" onClick={onFinish} disabled={save.isPending}>
                    {t('writing.finishWithoutSaving')}
                  </Button>
                </>
              )}
            </div>
          </section>
        ) : (
          <section className="flex flex-col items-start gap-4">
            <Alert variant="info">
              <AlertTitle>
                <span ref={headingRef} tabIndex={-1} className="outline-none">
                  {t('writing.offTitle')}
                </span>
              </AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-3">
                {t('writing.offDescription')}
                <Button asChild variant="link">
                  <Link href="/settings">{t('writing.openSettings')}</Link>
                </Button>
              </AlertDescription>
            </Alert>
            <Button onClick={onFinish}>{t('runner.finish')}</Button>
          </section>
        )}
        <div>
          <Button variant="ghost" onClick={() => setState(previousStep)} disabled={save.isPending}>
            {t('runner.back')}
          </Button>
        </div>
      </div>
    );
  }

  if (!prompt) return null;
  const fieldId = `${id}-${prompt.key}`;

  return (
    <div className="flex flex-col gap-6">
      {state.index === 0 ? (
        <p className="text-body-lg lg:text-body-lg-desktop">{t('runner.intro')}</p>
      ) : null}
      <section className="flex flex-col gap-4 rounded-md bg-card p-4 shadow-card md:p-5 lg:p-6">
        {prompt.field ? (
          <p className="text-label font-semibold text-primary">
            {t(`thoughtRecord.fields.${prompt.field}`)}
          </p>
        ) : null}
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 font-semibold text-heading outline-none lg:text-h3-desktop"
        >
          {prompt.prompt}
        </h2>
        {prompt.hint ? <p className="text-body text-muted-foreground">{prompt.hint}</p> : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor={fieldId}>{t('writing.answerLabel')}</Label>
          <Textarea
            id={fieldId}
            maxLength={2000}
            value={answers[prompt.key] ?? ''}
            onChange={(event) =>
              setAnswers((current) => ({ ...current, [prompt.key]: event.target.value }))
            }
            aria-describedby={canSave ? undefined : `${fieldId}-note`}
          />
          {canSave ? null : (
            <p id={`${fieldId}-note`} className="text-body-sm text-muted-foreground">
              {t('writing.notSavedNote')}
            </p>
          )}
        </div>
      </section>
      <StepNav
        state={state}
        onBack={() => setState(previousStep)}
        onNext={() => setState(nextStep)}
      />
    </div>
  );
}
