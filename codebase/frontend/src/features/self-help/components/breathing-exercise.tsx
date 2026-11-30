'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { SquareIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  breathingPosition,
  circleScale,
  CIRCLE_SCALES,
  formatClock,
} from '@/features/self-help/lib/steps';
import type { BreathingStep } from '@/features/self-help/types';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils/cn';

const DURATION_OPTIONS = [1, 2, 3, 5] as const;

type BreathingExerciseProps = {
  steps: BreathingStep[];
  defaultMinutes: number;
  paused: boolean;
  onRunningChange: (running: boolean) => void;
  onFinish: () => void;
};

/**
 * Paced breathing: pick a duration, then follow the repeating cycle. With reduced motion the
 * circle is replaced by the phase name and a countdown.
 */
export function BreathingExercise({
  steps,
  defaultMinutes,
  paused,
  onRunningChange,
  onFinish,
}: BreathingExerciseProps) {
  const t = useTranslations('tools.breathing');
  const tRunner = useTranslations('tools.runner');
  const id = useId();
  const reducedMotion = useReducedMotion();
  const closest = DURATION_OPTIONS.reduce((best, m) =>
    Math.abs(m - defaultMinutes) < Math.abs(best - defaultMinutes) ? m : best,
  );
  const [minutes, setMinutes] = useState<number>(closest);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const total = minutes * 60;

  // Seconds so far, kept in a ref so the interval can decide when the session ends.
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!running || paused) return;
    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= total) {
        window.clearInterval(timer);
        setRunning(false);
        onRunningChange(false);
        onFinish();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, paused, total, onFinish, onRunningChange]);

  function start() {
    elapsedRef.current = 0;
    setElapsed(0);
    setRunning(true);
    onRunningChange(true);
  }

  function stop() {
    setRunning(false);
    onRunningChange(false);
    elapsedRef.current = 0;
    setElapsed(0);
  }

  if (!running) {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-body-lg lg:text-body-lg-desktop">{tRunner('intro')}</p>
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-heading">{t('cycle')}</p>
          <ol className="flex list-decimal flex-col gap-1 ps-6 text-body">
            {steps.map((step, index) => (
              <li key={index}>
                {t(`phase.${step.phase}`)}: {t('secondsLeft', { seconds: step.seconds })}
                {step.instruction ? ` (${step.instruction})` : null}
              </li>
            ))}
          </ol>
        </div>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-label font-semibold text-heading">{t('chooseDuration')}</legend>
          <div className="flex flex-wrap gap-3">
            {DURATION_OPTIONS.map((option) => (
              <label
                key={option}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-4 text-body',
                  option === minutes ? 'border-primary bg-secondary text-primary' : 'border-input bg-card',
                )}
              >
                <input
                  type="radio"
                  name={`${id}-duration`}
                  value={option}
                  checked={option === minutes}
                  onChange={() => setMinutes(option)}
                  className="size-5 accent-primary"
                />
                {t('durationOption', { minutes: option })}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <Button onClick={start}>{tRunner('start')}</Button>
        </div>
      </div>
    );
  }

  const { phaseIndex, secondsLeft } = breathingPosition(steps, elapsed);
  const phase = steps[phaseIndex] ?? steps[0];
  if (!phase) return null;
  const previousPhase = steps[(phaseIndex - 1 + steps.length) % steps.length]?.phase;
  const progress = (phase.seconds - secondsLeft + 1) / phase.seconds;
  const scale = circleScale(
    phase.phase,
    progress,
    previousPhase === 'inhale' ? CIRCLE_SCALES[CIRCLE_SCALES.length - 1] ?? 'scale-125' : 'scale-75',
  );

  return (
    <div className="flex flex-col items-center gap-6">
      {reducedMotion ? (
        <p className="text-body-sm text-muted-foreground">{t('reducedMotion')}</p>
      ) : (
        <div className="flex size-64 items-center justify-center" aria-hidden="true">
          <div
            className={cn(
              'size-48 rounded-full bg-secondary transition-transform duration-1000 ease-linear motion-reduce:transition-none',
              scale,
            )}
          />
        </div>
      )}
      <div className="flex flex-col items-center gap-2 text-center" aria-live="polite">
        <p className="text-h2 font-semibold text-heading lg:text-h2-desktop">{t(`phase.${phase.phase}`)}</p>
        <p className="text-body-lg tabular-nums lg:text-body-lg-desktop">
          {t('secondsLeft', { seconds: secondsLeft })}
        </p>
        {phase.instruction ? <p className="text-body text-muted-foreground">{phase.instruction}</p> : null}
      </div>
      <p className="text-body-sm text-muted-foreground tabular-nums">
        {t('timeLeft', { time: formatClock(total - elapsed) })}
      </p>
      <Button variant="secondary" onClick={stop}>
        <SquareIcon aria-hidden="true" />
        {t('stop')}
      </Button>
    </div>
  );
}
