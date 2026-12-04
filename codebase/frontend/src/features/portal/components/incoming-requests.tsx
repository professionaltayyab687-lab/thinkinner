'use client';

import { useTranslations } from 'next-intl';

import { LocalDateTime } from '@/components/shared/local-date-time';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIncomingRequests, useRequestAction } from '@/features/portal/api/portal';
import { LoadError } from '@/features/portal/components/load-error';
import type { IncomingRequest, RequestAction } from '@/features/portal/types';

/** A session can be confirmed only before it starts and completed only after. */
function actionsFor(request: IncomingRequest): RequestAction[] {
  const started = new Date(request.startsAt).getTime() <= Date.now();
  if (request.status === 'requested') return started ? ['decline'] : ['confirm', 'decline'];
  return started ? ['complete'] : [];
}

function RequestItem({ request }: { request: IncomingRequest }) {
  const t = useTranslations('portal.requests');
  const act = useRequestAction();
  const name = request.consumer.displayName ?? t('unnamed');
  const actions = actionsFor(request);

  return (
    <li className="flex flex-col gap-3 px-4 py-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-h4 font-semibold text-heading">{name}</h3>
        <p className="text-body">
          <LocalDateTime iso={request.startsAt} />
        </p>
        {request.message ? (
          <p className="max-w-reading text-body-sm whitespace-pre-line text-muted-foreground">
            {request.message}
          </p>
        ) : null}
      </div>
      {act.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription>{t('actionError')}</AlertDescription>
        </Alert>
      ) : null}
      {actions.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {actions.map((action) => (
            <Button
              key={action}
              variant={action === 'decline' ? 'secondary' : 'primary'}
              loading={act.isPending && act.variables.action === action}
              disabled={act.isPending}
              onClick={() => act.mutate({ id: request.id, action })}
            >
              {t(`actions.${action}`)}
              <span className="sr-only">{t('actionName', { name })}</span>
            </Button>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function RequestList({ status }: { status: 'requested' | 'confirmed' }) {
  const t = useTranslations('portal.requests');
  const tCommon = useTranslations('common');
  const requests = useIncomingRequests(status);
  const items = requests.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h3 font-semibold text-heading">{t(`${status}.title`)}</h2>
      {requests.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : requests.isError && items.length === 0 ? (
        <LoadError message={t('loadError')} onRetry={() => void requests.refetch()} />
      ) : items.length === 0 ? (
        <p className="text-body text-muted-foreground">{t(`${status}.empty`)}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
          {items.map((request) => (
            <RequestItem key={request.id} request={request} />
          ))}
        </ul>
      )}
      {requests.hasNextPage ? (
        <div>
          <Button
            variant="secondary"
            onClick={() => void requests.fetchNextPage()}
            loading={requests.isFetchingNextPage}
          >
            {tCommon('showMore')}
          </Button>
        </div>
      ) : null}
    </section>
  );
}

/** Requests waiting for an answer, then confirmed sessions (completable once they start). */
export function IncomingRequests() {
  return (
    <div className="flex flex-col gap-8">
      <RequestList status="requested" />
      <RequestList status="confirmed" />
    </div>
  );
}
