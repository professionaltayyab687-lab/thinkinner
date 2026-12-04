import { Link, useParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminProfessional } from '@/features/professionals/api/professionals';
import { ProfileDetails } from '@/features/professionals/components/profile-details';
import { ReviewHistory } from '@/features/professionals/components/review-history';
import { ReviewPanel } from '@/features/professionals/components/review-panel';
import { VerificationBadge } from '@/features/professionals/components/verification-badge';
import { professionalErrorText } from '@/features/professionals/lib/api-error-text';
import { formatDateTime, shortId } from '@/lib/utils/format';

export default function ProfessionalReviewPage() {
  const { id = '' } = useParams();
  const query = useAdminProfessional(id);
  const professional = query.data;

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="pt-6">
        <Link
          to="/professionals"
          className="text-body-sm text-primary underline-offset-4 hover:underline"
        >
          Back to professionals
        </Link>
      </div>
      {query.error ? (
        <Alert variant="error">
          <AlertTitle>Could not load this profile</AlertTitle>
          <AlertDescription>{professionalErrorText(query.error)}</AlertDescription>
        </Alert>
      ) : !professional ? (
        <div className="flex flex-col gap-4" aria-busy>
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <PageHeader className="py-0 lg:py-0" title={professional.displayName} />
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={professional.verificationStatus} />
            {professional.isDemo ? <StatusBadge tone="info">DEMO</StatusBadge> : null}
            {professional.verifiedAt ? (
              <span
                className="text-caption text-muted-foreground"
                title={professional.verifiedBy ?? undefined}
              >
                Last verified {formatDateTime(professional.verifiedAt)}
                {professional.verifiedBy ? ` by ${shortId(professional.verifiedBy)}` : ''}
              </span>
            ) : null}
          </div>
          <ProfileDetails professional={professional} />
          <ReviewPanel key={professional.id} professional={professional} />
          <ReviewHistory reviews={professional.reviews} />
        </>
      )}
    </div>
  );
}
