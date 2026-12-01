'use client';

import Link from 'next/link';
import { MessageCircleHeartIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { ConfirmDeleteButton } from '@/components/shared/confirm-delete-button';
import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCheckinHistory, useDeleteCheckin } from '@/features/checkins/api/checkins';
import { CHECKIN_INTENSITIES } from '@/features/checkins/schemas';
import type { Checkin } from '@/features/checkins/types';

function CheckinItem({ checkin }: { checkin: Checkin }) {
  const t = useTranslations('checkins');
  const format = useFormatter();
  const remove = useDeleteCheckin();
  const date = format.dateTime(new Date(checkin.createdAt), { dateStyle: 'medium', timeStyle: 'short' });
  const intensity = CHECKIN_INTENSITIES.find((level) => level === checkin.intensity);

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-body-sm text-muted-foreground">{date}</p>
        <p className="text-body font-semibold text-heading">
          {checkin.feeling ? t(`feelings.${checkin.feeling}`) : t('history.noFeeling')}
          {checkin.feeling && intensity ? (
            <span className="font-normal text-muted-foreground">
              {' · '}
              {t(`intensity.levels.${intensity}`)}
            </span>
          ) : null}
        </p>
        {checkin.tags.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label={t('history.tagsLabel')}>
            {checkin.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-secondary px-3 py-1 text-body-sm text-secondary-foreground">
                {t(`tags.${tag}`)}
              </li>
            ))}
          </ul>
        ) : null}
        {checkin.note ? (
          <p className="max-w-reading text-body whitespace-pre-line text-muted-foreground">{checkin.note}</p>
        ) : null}
      </div>
      <ConfirmDeleteButton
        label={t('history.delete.label', { date })}
        title={t('history.delete.title')}
        description={t('history.delete.description')}
        confirmLabel={t('history.delete.confirm')}
        errorMessage={t('history.delete.error')}
        onConfirm={() => remove.mutateAsync(checkin.id)}
      />
    </li>
  );
}

/** The caller's check-ins, newest first, each with a delete action. */
export function CheckinHistory() {
  const t = useTranslations('checkins.history');
  const tCommon = useTranslations('common');
  const history = useCheckinHistory();
  const checkins = history.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section aria-labelledby="checkin-history-title" className="flex flex-col gap-4">
      <h2 id="checkin-history-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
        {t('title')}
      </h2>
      {history.isPending ? (
        <Skeleton className="h-32 w-full" />
      ) : history.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription className="flex flex-col items-start gap-3">
            {t('loadError')}
            <Button variant="secondary" onClick={() => void history.refetch()}>
              {tCommon('retry')}
            </Button>
          </AlertDescription>
        </Alert>
      ) : checkins.length === 0 ? (
        <EmptyState
          icon={MessageCircleHeartIcon}
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button asChild variant="secondary">
              <Link href="/check-in">{t('empty.cta')}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
            {checkins.map((checkin) => (
              <CheckinItem key={checkin.id} checkin={checkin} />
            ))}
          </ul>
          {history.hasNextPage ? (
            <div>
              <Button
                variant="secondary"
                onClick={() => void history.fetchNextPage()}
                loading={history.isFetchingNextPage}
              >
                {tCommon('showMore')}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
