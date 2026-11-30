'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

import { StepNav } from '@/features/self-help/components/step-nav';
import { nextStep, previousStep, startSteps } from '@/features/self-help/lib/steps';
import type { GroundingStep } from '@/features/self-help/types';

/** Grounding (for example 5-4-3-2-1): one step per screen. */
export function GroundingExercise({ steps, onFinish }: { steps: GroundingStep[]; onFinish: () => void }) {
  const t = useTranslations('tools');
  const [state, setState] = useState(() => startSteps(steps.length));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const step = steps[state.index];

  useEffect(() => {
    if (state.done) onFinish();
  }, [state.done, onFinish]);

  // Move focus to the new step so screen reader and keyboard users follow along.
  useEffect(() => {
    if (state.index > 0) headingRef.current?.focus();
  }, [state.index]);

  if (!step) return null;

  return (
    <div className="flex flex-col gap-6">
      {state.index === 0 ? <p className="text-body-lg lg:text-body-lg-desktop">{t('runner.intro')}</p> : null}
      <section className="flex flex-col gap-3 rounded-md bg-card p-4 shadow-card md:p-5 lg:p-6">
        <h2 ref={headingRef} tabIndex={-1} className="text-h2 font-semibold text-heading outline-none lg:text-h2-desktop">
          {step.title}
        </h2>
        {step.count ? (
          <p className="text-body font-semibold text-primary">{t('grounding.count', { count: step.count })}</p>
        ) : null}
        <p className="text-body-lg lg:text-body-lg-desktop">{step.instruction}</p>
      </section>
      <StepNav
        state={state}
        onBack={() => setState(previousStep)}
        onNext={() => setState(nextStep)}
      />
    </div>
  );
}
