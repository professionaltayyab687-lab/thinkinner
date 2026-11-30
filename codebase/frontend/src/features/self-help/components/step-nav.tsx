'use client';

import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { isLastStep, type StepState } from '@/features/self-help/lib/steps';

type StepNavProps = {
  state: StepState;
  onBack: () => void;
  onNext: () => void;
};

/** "Step x of y" with Back and Next (or Finish on the last screen). */
export function StepNav({ state, onBack, onNext }: StepNavProps) {
  const t = useTranslations('tools.runner');
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-sm text-muted-foreground tabular-nums">
        {t('stepOf', { current: state.index + 1, total: state.total })}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onBack} disabled={state.index === 0}>
          <ArrowLeftIcon aria-hidden="true" />
          {t('back')}
        </Button>
        <Button onClick={onNext}>
          {isLastStep(state) ? t('finish') : t('next')}
          {isLastStep(state) ? null : <ArrowRightIcon aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
