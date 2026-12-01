'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRightIcon, CheckCircle2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { suggestionHref, useJourney } from '@/features/journey';

type CheckinConfirmationProps = {
  /** False when everything was skipped and nothing was sent. */
  saved: boolean;
};

/** A calm acknowledgement and one suggested next step. No interpretation of what was chosen. */
export function CheckinConfirmation({ saved }: CheckinConfirmationProps) {
  const t = useTranslations('checkins.confirmation');
  const journey = useJourney();
  const headingRef = useRef<HTMLHeadingElement>(null);
  // The journey was just invalidated by the check-in, so wait for the fresh suggestions.
  const loading = journey.isPending || (journey.isFetching && journey.isStale);
  const suggestion = journey.data?.suggestions[0];

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      <section className="flex flex-col items-start gap-4 rounded-md bg-card p-4 shadow-card md:p-5 lg:p-6">
        <CheckCircle2Icon className="size-8 text-success" aria-hidden="true" />
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-h2 font-semibold text-heading outline-none lg:text-h2-desktop"
        >
          {t('title')}
        </h2>
        <p className="text-body text-muted-foreground">
          {saved ? t('savedDescription') : t('skippedDescription')}
        </p>
      </section>

      <section
        aria-labelledby="checkin-next-step"
        className="flex flex-col items-start gap-3 rounded-md border border-border bg-card p-4 md:p-5 lg:p-6"
      >
        <p id="checkin-next-step" className="text-label font-semibold text-muted-foreground">
          {t('nextStepLabel')}
        </p>
        {loading ? (
          <div className="flex w-full flex-col gap-3">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-11 w-32" />
          </div>
        ) : suggestion ? (
          <>
            <p className="text-label font-semibold text-primary">{t(`kinds.${suggestion.kind}`)}</p>
            <h3 className="text-h3 font-semibold text-heading lg:text-h3-desktop">{suggestion.title}</h3>
            <Button asChild>
              <Link href={suggestionHref(suggestion)}>
                {t(`open.${suggestion.kind}`)}
                <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </>
        ) : (
          <>
            <p className="text-body text-foreground">{t('fallbackDescription')}</p>
            <Button asChild>
              <Link href="/tools">
                {t('fallbackCta')}
                <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </>
        )}
      </section>

      <div>
        <Button asChild variant="secondary">
          <Link href="/home">{t('backHome')}</Link>
        </Button>
      </div>
    </div>
  );
}
