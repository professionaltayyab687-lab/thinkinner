import { Card } from '@/components/ui/card';
import { VerificationBadge } from '@/features/professionals/components/verification-badge';
import type { AdminProfessionalDetail } from '@/features/professionals/types';
import { formatDateTime, shortId } from '@/lib/utils/format';

/** Past decisions, newest first, with who made them and their internal notes. */
export function ReviewHistory({ reviews }: { reviews: AdminProfessionalDetail['reviews'] }) {
  return (
    <Card>
      <h2 className="text-h3 font-semibold">Review history</h2>
      {reviews.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">No decisions yet.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {reviews.map((review) => (
            <li key={review.id} className="flex flex-col gap-2 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge status={review.decision} />
                <span
                  className="text-caption text-muted-foreground"
                  title={review.reviewerId ?? undefined}
                >
                  {formatDateTime(review.createdAt)} ·{' '}
                  {review.reviewerId ? `by ${shortId(review.reviewerId)}` : 'reviewer removed'}
                </span>
              </div>
              {review.notes ? (
                <p className="text-body-sm whitespace-pre-line">{review.notes}</p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
