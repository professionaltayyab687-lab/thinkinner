import { useState } from 'react';

import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { type ContentKind, useDeleteContent, useEditorialAction } from '@/features/content/api/content';
import { contentErrorText } from '@/features/content/lib/api-error-text';
import type { ContentStatus, EditorialAction } from '@/features/content/types';

type Pending = EditorialAction | 'delete';

type EditorialActionsProps = {
  kind: ContentKind;
  id: string;
  title: string;
  status: ContentStatus;
  /** Called after a soft delete succeeds (e.g. to leave the edit page). */
  onDeleted: () => void;
  /** Disables the actions, e.g. while the form has unsaved changes. */
  disabled?: boolean;
};

const NOUN: Record<ContentKind, string> = { lessons: 'lesson', exercises: 'exercise' };

type ActionCopy = { label: string; confirm?: { title: string; description: string; destructive: boolean } };

function copyFor(kind: ContentKind, title: string): Record<Pending, ActionCopy> {
  const noun = NOUN[kind];
  return {
    submit: { label: 'Submit for review' },
    restore: { label: 'Restore to draft' },
    publish: {
      label: 'Publish',
      confirm: {
        title: `Publish this ${noun}?`,
        description: `"${title}" becomes visible to everyone in the app. You are recorded as the reviewer, and the action is audited.`,
        destructive: false,
      },
    },
    archive: {
      label: 'Archive',
      confirm: {
        title: `Archive this ${noun}?`,
        description: `"${title}" is hidden from the app. You can restore it to draft later.`,
        destructive: true,
      },
    },
    delete: {
      label: 'Delete',
      confirm: {
        title: `Delete this ${noun}?`,
        description: `"${title}" is removed from the admin lists. The record is kept for history and the deletion is audited.`,
        destructive: true,
      },
    },
  };
}

/** Which actions each status allows; mirrors the API state machine. */
const ACTIONS_BY_STATUS: Record<ContentStatus, Pending[]> = {
  draft: ['submit', 'archive', 'delete'],
  in_review: ['publish', 'archive'],
  published: ['archive'],
  archived: ['restore', 'delete'],
};

/** Status buttons for a lesson or exercise; publish, archive and delete ask first. */
export function EditorialActions({ kind, id, title, status, onDeleted, disabled }: EditorialActionsProps) {
  const action = useEditorialAction(kind, id);
  const remove = useDeleteContent(kind, id);
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const copy = copyFor(kind, title);
  const isPending = action.isPending || remove.isPending;
  const error = action.error ?? remove.error;

  function run(pending: Pending) {
    if (pending === 'delete') {
      remove.mutate(undefined, {
        onSuccess: () => {
          setConfirming(null);
          onDeleted();
        },
      });
    } else {
      action.mutate(pending, { onSuccess: () => setConfirming(null) });
    }
  }

  function start(pending: Pending) {
    action.reset();
    remove.reset();
    if (copy[pending].confirm) setConfirming(pending);
    else run(pending);
  }

  const confirmCopy = confirming ? copy[confirming] : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {ACTIONS_BY_STATUS[status].map((pending) => (
          <Button
            key={pending}
            variant={pending === 'publish' || pending === 'submit' ? 'primary' : 'secondary'}
            onClick={() => start(pending)}
            disabled={disabled || isPending}
            loading={isPending && confirming === null && action.variables === pending}
          >
            {copy[pending].label}
          </Button>
        ))}
      </div>
      {error && confirming === null ? (
        <Alert variant="error">
          <AlertDescription>{contentErrorText(error)}</AlertDescription>
        </Alert>
      ) : null}
      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
        title={confirmCopy?.confirm?.title ?? ''}
        description={confirmCopy?.confirm?.description ?? ''}
        confirmLabel={confirmCopy?.label ?? ''}
        destructive={confirmCopy?.confirm?.destructive ?? true}
        onConfirm={() => {
          if (confirming) run(confirming);
        }}
        isPending={isPending}
        errorMessage={error ? contentErrorText(error) : null}
      />
    </div>
  );
}
