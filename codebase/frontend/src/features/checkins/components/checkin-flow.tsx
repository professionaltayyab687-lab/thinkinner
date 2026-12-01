'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { UrgentHelpLink } from '@/components/shared/urgent-help-link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useCurrentUser } from '@/features/auth';
import { useCreateCheckin } from '@/features/checkins/api/checkins';
import { CheckinConfirmation } from '@/features/checkins/components/checkin-confirmation';
import { CheckinOption } from '@/features/checkins/components/checkin-option';
import {
  buildCheckinInput,
  emptyDraft,
  nextCheckinStep,
  previousCheckinStep,
  toggleTag,
  visibleSteps,
  type CheckinStep,
} from '@/features/checkins/lib/flow';
import {
  CHECKIN_FEELINGS,
  CHECKIN_INTENSITIES,
  CHECKIN_TAGS,
  NOTE_MAX_LENGTH,
} from '@/features/checkins/schemas';
import type { CheckinDraft } from '@/features/checkins/types';

/** Clears the answer of a skipped step. */
function clearStep(draft: CheckinDraft, step: CheckinStep): CheckinDraft {
  switch (step) {
    case 'feeling':
      return { ...draft, feeling: null, intensity: null };
    case 'intensity':
      return { ...draft, intensity: null };
    case 'tags':
      return { ...draft, tags: [] };
    case 'note':
      return { ...draft, note: '' };
  }
}

/**
 * `/check-in`: one question per screen (feeling → intensity → topics → note), every step
 * skippable. The note is offered only when private notes are on and is sent only then.
 */
export function CheckinFlow() {
  const t = useTranslations('checkins');
  const id = useId();
  const user = useCurrentUser();
  const create = useCreateCheckin();
  const [step, setStep] = useState<CheckinStep>('feeling');
  const [draft, setDraft] = useState<CheckinDraft>(emptyDraft);
  const [result, setResult] = useState<{ saved: boolean } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedRef = useRef(false);

  const notesEnabled = user.data?.savePrivateEntries === true;
  const steps = visibleSteps(draft);

  useEffect(() => {
    // Move focus to the new question, but not on first load.
    if (movedRef.current) headingRef.current?.focus();
  }, [step]);

  function finish(finalDraft: CheckinDraft) {
    const input = buildCheckinInput(finalDraft, notesEnabled);
    if (!input) {
      setResult({ saved: false });
      return;
    }
    create.mutate(input, { onSuccess: () => setResult({ saved: true }) });
  }

  function goNext(nextDraft: CheckinDraft) {
    setDraft(nextDraft);
    const next = nextCheckinStep(step, nextDraft);
    if (next) {
      movedRef.current = true;
      create.reset();
      setStep(next);
    } else {
      finish(nextDraft);
    }
  }

  function goBack() {
    const previous = previousCheckinStep(step, draft);
    if (previous) {
      movedRef.current = true;
      create.reset();
      setStep(previous);
    }
  }

  const isFirst = steps.indexOf(step) === 0;
  const isLast = nextCheckinStep(step, draft) === null;
  const pending = create.isPending;

  let question;
  if (step === 'feeling') {
    question = (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHECKIN_FEELINGS.map((feeling) => (
          <CheckinOption
            key={feeling}
            id={`${id}-feeling-${feeling}`}
            type="radio"
            name={`${id}-feeling`}
            label={t(`feelings.${feeling}`)}
            checked={draft.feeling === feeling}
            onChange={() => setDraft((d) => ({ ...d, feeling }))}
          />
        ))}
      </div>
    );
  } else if (step === 'intensity') {
    question = (
      <div className="flex flex-col gap-3">
        {CHECKIN_INTENSITIES.map((level) => (
          <CheckinOption
            key={level}
            id={`${id}-intensity-${level}`}
            type="radio"
            name={`${id}-intensity`}
            label={t(`intensity.levels.${level}`)}
            checked={draft.intensity === level}
            onChange={() => setDraft((d) => ({ ...d, intensity: level }))}
          />
        ))}
      </div>
    );
  } else if (step === 'tags') {
    question = (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHECKIN_TAGS.map((tag) => (
          <CheckinOption
            key={tag}
            id={`${id}-tag-${tag}`}
            type="checkbox"
            label={t(`tags.${tag}`)}
            checked={draft.tags.includes(tag)}
            onChange={() => setDraft((d) => ({ ...d, tags: toggleTag(d.tags, tag) }))}
          />
        ))}
      </div>
    );
  } else if (user.isPending) {
    question = <Skeleton className="h-28 w-full" />;
  } else if (notesEnabled) {
    question = (
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-note`}>{t('note.label')}</Label>
        <Textarea
          id={`${id}-note`}
          maxLength={NOTE_MAX_LENGTH}
          value={draft.note}
          onChange={(event) => setDraft((d) => ({ ...d, note: event.target.value }))}
          aria-describedby={`${id}-note-help`}
        />
        <p id={`${id}-note-help`} className="text-body-sm text-muted-foreground">
          {t('note.help')}
        </p>
      </div>
    );
  } else {
    question = (
      <Alert variant="info">
        <AlertTitle>{t('note.offTitle')}</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {t('note.offDescription')}
          <Button asChild variant="link">
            <Link href="/settings">{t('note.openSettings')}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-reading flex-col gap-6 pt-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-h4 font-semibold text-heading">{t('title')}</h1>
        {result ? null : (
          <Button asChild variant="ghost">
            <Link href="/home" aria-label={t('exitLabel')}>
              <XIcon aria-hidden="true" />
              {t('exit')}
            </Link>
          </Button>
        )}
      </header>

      {result ? (
        <CheckinConfirmation saved={result.saved} />
      ) : (
        <div className="flex flex-col gap-6">
          <fieldset
            className="flex flex-col gap-4"
            disabled={pending}
            aria-labelledby={`${id}-question`}
            aria-describedby={`${id}-hint`}
          >
            <p className="text-body-sm text-muted-foreground tabular-nums">
              {t('questionOf', { current: steps.indexOf(step) + 1, total: steps.length })}
            </p>
            <h2
              id={`${id}-question`}
              ref={headingRef}
              tabIndex={-1}
              className="text-h2 font-semibold text-heading outline-none lg:text-h2-desktop"
            >
              {t(`questions.${step}`)}
            </h2>
            <p id={`${id}-hint`} className="text-body text-muted-foreground">
              {t(`hints.${step}`)}
            </p>
            {question}
          </fieldset>

          {create.isError ? (
            <Alert variant="error" role="alert">
              <AlertDescription>{t('errors.save')}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {isFirst ? null : (
              <Button variant="secondary" onClick={goBack} disabled={pending}>
                <ArrowLeftIcon aria-hidden="true" />
                {t('back')}
              </Button>
            )}
            <Button onClick={() => goNext(draft)} loading={pending}>
              {isLast ? t('finish') : t('next')}
              {isLast ? null : <ArrowRightIcon aria-hidden="true" />}
            </Button>
            <Button variant="ghost" onClick={() => goNext(clearStep(draft, step))} disabled={pending}>
              {t('skip')}
            </Button>
          </div>
        </div>
      )}

      <UrgentHelpLink className="border-t border-divider pt-6" />
    </div>
  );
}
