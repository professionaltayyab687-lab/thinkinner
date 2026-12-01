'use client';

import Link from 'next/link';
import {
  ArrowRightIcon,
  BookOpenIcon,
  MessageCircleHeartIcon,
  SparklesIcon,
  WindIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useJourney } from '@/features/journey/api/journey';
import { activityHref } from '@/features/journey/lib/activity';
import { suggestionHref } from '@/features/journey/lib/suggestion-href';
import type { Journey } from '@/features/journey/types';

type PeriodCounts = Journey['week'];

/** Counts for this week and month, described in words; no scores or streaks. */
function PeriodSummary({ period, counts }: { period: 'week' | 'month'; counts: PeriodCounts }) {
  const t = useTranslations('journey.summary');
  const lines = [
    counts.exercisesPractised > 0 ? t('practised', { count: counts.exercisesPractised }) : null,
    counts.lessonsCompleted > 0 ? t('lessons', { count: counts.lessonsCompleted }) : null,
    counts.checkins > 0 ? t('checkins', { count: counts.checkins }) : null,
  ].filter((line): line is string => line !== null);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-h4 font-semibold text-heading">{t(`${period}.title`)}</h3>
      {lines.length > 0 ? (
        <ul className="flex flex-col gap-1 text-body">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="text-body text-muted-foreground">{t(`${period}.empty`)}</p>
      )}
    </div>
  );
}

function Suggestions({ suggestions }: { suggestions: Journey['suggestions'] }) {
  const t = useTranslations('journey.suggestions');
  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="journey-suggestions-title" className="flex flex-col gap-4">
      <h2 id="journey-suggestions-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
        {t('title')}
      </h2>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {suggestions.map((suggestion) => (
          <li key={`${suggestion.kind}-${suggestion.id}`}>
            <Card className="h-full gap-4">
              <CardHeader className="gap-2">
                <p className="text-label font-semibold text-muted-foreground">
                  {t(`kinds.${suggestion.kind}`)}
                </p>
                <h3 className="text-h4 font-semibold text-heading">{suggestion.title}</h3>
                <p className="text-body-sm text-muted-foreground">{t(`reasons.${suggestion.reason}`)}</p>
              </CardHeader>
              <div className="mt-auto">
                <Button asChild variant="secondary">
                  <Link href={suggestionHref(suggestion)}>
                    {t(`open.${suggestion.kind}`)}
                    <ArrowRightIcon aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

const ACTIVITY_ICONS = {
  lesson_completed: BookOpenIcon,
  exercise_completed: WindIcon,
  checkin_completed: MessageCircleHeartIcon,
} as const;

const ACTIVITY_KINDS = ['lesson_completed', 'exercise_completed', 'checkin_completed'] as const;

function activityKind(type: string): (typeof ACTIVITY_KINDS)[number] | 'other' {
  return ACTIVITY_KINDS.find((kind) => kind === type) ?? 'other';
}

function RecentActivity({ activity }: { activity: Journey['recentActivity'] }) {
  const t = useTranslations('journey.activity');
  const format = useFormatter();

  return (
    <section aria-labelledby="journey-activity-title" className="flex flex-col gap-4">
      <h2 id="journey-activity-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
        {t('title')}
      </h2>
      {activity.length === 0 ? (
        <EmptyState
          icon={SparklesIcon}
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button asChild variant="secondary">
              <Link href="/check-in">{t('empty.cta')}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
          {activity.map((item) => {
            const kind = activityKind(item.type);
            const Icon = kind === 'other' ? SparklesIcon : ACTIVITY_ICONS[kind];
            const label = item.title
              ? t(`withTitle.${kind}`, { title: item.title })
              : t(`withoutTitle.${kind}`);
            const href = activityHref(item);
            return (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 flex-col">
                  {href ? (
                    <Link href={href} className="text-body text-primary underline-offset-4 hover:underline">
                      {label}
                    </Link>
                  ) : (
                    <span className="text-body">{label}</span>
                  )}
                  <span className="text-body-sm text-muted-foreground">
                    {format.dateTime(new Date(item.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** My Journey: a descriptive summary, suggestions and recent activity from `GET /me/journey`. */
export function JourneyOverview() {
  const t = useTranslations('journey');
  const tCommon = useTranslations('common');
  const journey = useJourney();

  if (journey.isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (journey.isError) {
    return (
      <Alert variant="error" role="alert">
        <AlertDescription className="flex flex-col items-start gap-3">
          {t('errors.load')}
          <Button variant="secondary" onClick={() => void journey.refetch()}>
            {tCommon('retry')}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const { week, month, suggestions, recentActivity } = journey.data;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="journey-summary-title">
        <Card className="gap-6">
          <h2 id="journey-summary-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
            {t('summary.title')}
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <PeriodSummary period="week" counts={week} />
            <PeriodSummary period="month" counts={month} />
          </div>
        </Card>
      </section>
      <Suggestions suggestions={suggestions} />
      <RecentActivity activity={recentActivity} />
    </div>
  );
}
