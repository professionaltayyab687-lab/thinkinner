'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { PauseIcon, PlayIcon, TimerIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { DemoBadge } from '@/components/shared/demo-badge';
import { UrgentHelpLink } from '@/components/shared/urgent-help-link';
import { Button } from '@/components/ui/button';
import type { Exercise } from '@/features/self-help/types';

type ExerciseFrameProps = {
  exercise: Pick<Exercise, 'title' | 'type' | 'durationMinutes' | 'isDemo'>;
  paused: boolean;
  onPausedChange: (paused: boolean) => void;
  /** Hide the pause control (e.g. on the finished screen). */
  canPause: boolean;
  children: ReactNode;
};

/**
 * Every exercise screen: title, time estimate, pause and exit controls, and the urgent help link.
 * While paused the content stays mounted (nothing is lost) but hidden.
 */
export function ExerciseFrame({ exercise, paused, onPausedChange, canPause, children }: ExerciseFrameProps) {
  const t = useTranslations('tools');

  return (
    <div className="mx-auto flex w-full max-w-reading flex-col gap-6 pt-6">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-label font-semibold text-muted-foreground">
              {t(`types.${exercise.type}`)}
            </span>
            {exercise.isDemo ? <DemoBadge /> : null}
          </div>
          <div className="flex gap-2">
            {canPause ? (
              <Button variant="secondary" onClick={() => onPausedChange(!paused)} aria-pressed={paused}>
                {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                {paused ? t('runner.resume') : t('runner.pause')}
              </Button>
            ) : null}
            <Button asChild variant="ghost">
              <Link href="/tools" aria-label={t('runner.exitLabel')}>
                <XIcon aria-hidden="true" />
                {t('runner.exit')}
              </Link>
            </Button>
          </div>
        </div>
        <h1 className="text-h1 font-semibold text-heading lg:text-h1-desktop">{exercise.title}</h1>
        <span className="inline-flex items-center gap-1 text-body-sm text-muted-foreground tabular-nums">
          <TimerIcon className="size-4" aria-hidden="true" />
          {t('minutes', { minutes: exercise.durationMinutes })}
        </span>
      </header>

      {paused ? (
        <section className="flex flex-col items-start gap-4 rounded-md border border-border bg-card p-6" role="status">
          <p className="text-body-lg text-heading lg:text-body-lg-desktop">{t('runner.paused')}</p>
          <Button onClick={() => onPausedChange(false)}>
            <PlayIcon aria-hidden="true" />
            {t('runner.resume')}
          </Button>
        </section>
      ) : null}
      <div hidden={paused} className="flex flex-col gap-6">
        {children}
      </div>

      <UrgentHelpLink className="border-t border-divider pt-6" />
    </div>
  );
}
