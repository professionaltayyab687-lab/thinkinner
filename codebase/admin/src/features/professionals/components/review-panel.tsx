import { useId, useState } from 'react';

import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { describedBy, FormField } from '@/features/content';
import { useReviewProfessional } from '@/features/professionals/api/professionals';
import { professionalErrorText } from '@/features/professionals/lib/api-error-text';
import { ACTIONS_BY_STATUS } from '@/features/professionals/lib/labels';
import { NOTES_MAX_LENGTH } from '@/features/professionals/schemas';
import type { AdminProfessional, VerificationAction } from '@/features/professionals/types';

const ACTION_COPY: Record<
  VerificationAction,
  { label: string; description: string; destructive: boolean }
> = {
  verify: {
    label: 'Verify',
    description:
      'The profile appears in the directory with a verified badge and can receive booking requests. Confirm that you have checked their credentials.',
    destructive: false,
  },
  reject: {
    label: 'Reject',
    description:
      'The profile stays hidden. The professional can change it and submit it for review again.',
    destructive: true,
  },
  suspend: {
    label: 'Suspend',
    description:
      'The profile leaves the directory and cannot receive or confirm booking requests. Existing requests are not cancelled automatically.',
    destructive: true,
  },
};

const WAITING_TEXT: Partial<Record<AdminProfessional['verificationStatus'], string>> = {
  invited: 'Waiting for the professional to complete and submit the profile.',
  rejected: 'Waiting for the professional to change the profile and submit it again.',
};

/** Internal notes and the verification actions allowed from the current status. */
export function ReviewPanel({ professional }: { professional: AdminProfessional }) {
  const id = useId();
  const [notes, setNotes] = useState('');
  const [action, setAction] = useState<VerificationAction | null>(null);
  const review = useReviewProfessional(professional.id);
  const actions = ACTIONS_BY_STATUS[professional.verificationStatus];

  return (
    <Card>
      <h2 className="text-h3 font-semibold">Review</h2>
      {actions.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">
          {WAITING_TEXT[professional.verificationStatus]}
        </p>
      ) : (
        <>
          <FormField
            id={`${id}-notes`}
            label="Internal notes (optional)"
            hint="Saved with your decision. Only platform admins see them."
          >
            <Textarea
              id={`${id}-notes`}
              value={notes}
              maxLength={NOTES_MAX_LENGTH}
              aria-describedby={describedBy(`${id}-notes`, undefined, true)}
              onChange={(event) => setNotes(event.target.value)}
            />
          </FormField>
          <div className="flex flex-wrap gap-3">
            {actions.map((item) => (
              <Button
                key={item}
                variant={ACTION_COPY[item].destructive ? 'destructive' : 'primary'}
                onClick={() => {
                  review.reset();
                  setAction(item);
                }}
              >
                {ACTION_COPY[item].label}
              </Button>
            ))}
          </div>
        </>
      )}
      {review.isSuccess ? (
        <Alert variant="success">
          <AlertDescription>Decision saved.</AlertDescription>
        </Alert>
      ) : null}
      {action ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setAction(null);
          }}
          title={`${ACTION_COPY[action].label} ${professional.displayName}?`}
          description={ACTION_COPY[action].description}
          confirmLabel={ACTION_COPY[action].label}
          destructive={ACTION_COPY[action].destructive}
          isPending={review.isPending}
          errorMessage={review.error ? professionalErrorText(review.error) : null}
          onConfirm={() =>
            review.mutate(
              { action, notes },
              {
                onSuccess: () => {
                  setNotes('');
                  setAction(null);
                },
              },
            )
          }
        />
      ) : null}
    </Card>
  );
}
