'use client';

import Link from 'next/link';
import { CheckCircle2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

type DoneScreenProps = {
  onAgain: () => void;
  /** Recording the completion failed; offers a retry. */
  completeError: boolean;
  onRetry: () => void;
  isSaving: boolean;
};

/** Shown after the last step. No streaks or scores, just a calm close. */
export function DoneScreen({ onAgain, completeError, onRetry, isSaving }: DoneScreenProps) {
  const t = useTranslations('tools');
  return (
    <section className="flex flex-col items-start gap-4 rounded-md bg-card p-6 shadow-card" aria-live="polite">
      <CheckCircle2Icon className="size-8 text-success" aria-hidden="true" />
      <h2 className="text-h2 font-semibold text-heading lg:text-h2-desktop">{t('runner.doneTitle')}</h2>
      <p className="text-body text-muted-foreground">{t('runner.doneDescription')}</p>
      {completeError ? (
        <Alert variant="error" role="alert">
          <AlertDescription className="flex flex-col items-start gap-3">
            {t('errors.complete')}
            <Button variant="secondary" onClick={onRetry} loading={isSaving}>
              {t('runner.finish')}
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/tools">{t('runner.backToTools')}</Link>
        </Button>
        <Button variant="secondary" onClick={onAgain}>
          {t('runner.again')}
        </Button>
      </div>
    </section>
  );
}
