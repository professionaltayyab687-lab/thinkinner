import { StatusBadge, type StatusTone } from '@/components/shared/status-badge';
import { STATUS_LABEL } from '@/features/content/lib/labels';
import type { ContentStatus } from '@/features/content/types';
import { formatDateTime, shortId } from '@/lib/utils/format';

const STATUS_TONE: Record<ContentStatus, StatusTone> = {
  draft: 'neutral',
  in_review: 'warning',
  published: 'success',
  archived: 'error',
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return <StatusBadge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</StatusBadge>;
}

export function DemoBadge() {
  return <StatusBadge tone="info">DEMO</StatusBadge>;
}

type ReviewInfoProps = {
  status: ContentStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
};

/** Who reviewed and when; shown for content that has been published. */
export function ReviewInfo({ status, reviewedBy, reviewedAt, publishedAt }: ReviewInfoProps) {
  if (!reviewedAt && !publishedAt) {
    return <span className="text-caption text-muted-foreground">Not reviewed yet</span>;
  }
  return (
    <span className="flex flex-col text-caption text-muted-foreground">
      {reviewedBy ? (
        <span title={reviewedBy}>
          {status === 'published' ? 'Published' : 'Last published'} by {shortId(reviewedBy)}
        </span>
      ) : null}
      {publishedAt ? <span>{formatDateTime(publishedAt)}</span> : null}
    </span>
  );
}
