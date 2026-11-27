import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useProcessDeletion } from '@/features/users/api/deletion-requests';
import type { DeletionRequest } from '@/features/users/types';
import { isApiError } from '@/lib/api';

type ProcessDeletionDialogProps = {
  /** The request being processed; null closes the dialog. Must have an email. */
  request: (DeletionRequest & { email: string }) | null;
  onClose: () => void;
  onDeleted: (request: DeletionRequest) => void;
};

function deletionErrorText(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'FORBIDDEN') return 'Only platform admins can delete accounts.';
    if (error.code === 'NOT_FOUND') return 'This account no longer exists. Refresh the list.';
    if (error.code === 'UNPROCESSABLE') {
      return 'This account cannot be deleted here (it is your own, or the request was withdrawn).';
    }
    if (error.code === 'NETWORK_ERROR') return 'Could not reach the server. Try again.';
  }
  return 'The account was not deleted. Try again.';
}

/** Typed-email confirmation before an account and its data are deleted for good. */
export function ProcessDeletionDialog({ request, onClose, onDeleted }: ProcessDeletionDialogProps) {
  const mutation = useProcessDeletion();

  function handleOpenChange(open: boolean) {
    if (!open) {
      mutation.reset();
      onClose();
    }
  }

  return (
    <ConfirmDialog
      // Remount per request so the typed text never carries over to another account.
      key={request?.userId ?? 'none'}
      open={request !== null}
      onOpenChange={handleOpenChange}
      title="Delete this account?"
      description={
        <>
          This permanently deletes <strong>{request?.email}</strong>, their profile and consent
          history. It cannot be undone. The deletion is recorded in the audit log.
        </>
      }
      confirmLabel="Delete account"
      isPending={mutation.isPending}
      errorMessage={mutation.isError ? deletionErrorText(mutation.error) : null}
      typedConfirmation={
        request ? { value: request.email, label: 'Type the account email to confirm' } : undefined
      }
      onConfirm={() => {
        if (!request) return;
        mutation.mutate(request.userId, {
          onSuccess: () => {
            mutation.reset();
            onDeleted(request);
          },
        });
      }}
    />
  );
}
