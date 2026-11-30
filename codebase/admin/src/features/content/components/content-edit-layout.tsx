import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ContentStatusBadge, DemoBadge, ReviewInfo } from '@/features/content/components/content-badges';
import { contentErrorText } from '@/features/content/lib/api-error-text';
import type { ContentStatus } from '@/features/content/types';
import { formatDateTime } from '@/lib/utils/format';

type Item = {
  title: string;
  status: ContentStatus;
  isDemo: boolean;
  reviewedBy: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
};

type ContentEditLayoutProps = {
  backTo: string;
  backLabel: string;
  newTitle: string;
  /** undefined while creating. */
  item: Item | undefined;
  isLoading: boolean;
  error: unknown;
  actions: ReactNode;
  editable: boolean;
  children: ReactNode;
};

/** Shared frame of the lesson and exercise editors: status, review info, actions, form. */
export function ContentEditLayout({
  backTo,
  backLabel,
  newTitle,
  item,
  isLoading,
  error,
  actions,
  editable,
  children,
}: ContentEditLayoutProps) {
  const back = (
    <Link to={backTo} className="text-body-sm text-primary underline-offset-4 hover:underline">
      {backLabel}
    </Link>
  );

  if (error) {
    return (
      <div className="flex flex-col gap-4 py-6">
        {back}
        <Alert variant="error">
          <AlertTitle>Could not load this item</AlertTitle>
          <AlertDescription>{contentErrorText(error)}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 py-6" aria-busy>
        {back}
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="pt-6">{back}</div>
      <PageHeader className="py-0 lg:py-0" title={item?.title ?? newTitle} />
      {item ? (
        <Card className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-label font-semibold">Status</span>
              <ContentStatusBadge status={item.status} />
              {item.isDemo ? <DemoBadge /> : null}
            </div>
            <ReviewInfo {...item} />
            <span className="text-caption text-muted-foreground">
              Last changed {formatDateTime(item.updatedAt)}
            </span>
          </div>
          {actions}
        </Card>
      ) : null}
      {item && !editable ? (
        <Alert variant="info">
          <AlertDescription>
            {item.status === 'published'
              ? 'Published content cannot be edited. Archive it, restore it to draft, then edit and submit it again.'
              : 'Archived content cannot be edited. Restore it to draft first.'}
          </AlertDescription>
        </Alert>
      ) : null}
      {children}
    </div>
  );
}
