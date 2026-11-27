import { useState } from 'react';
import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { DataTable, type DataTableColumn } from '@/components/shared/data-table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useDeletionRequests } from '@/features/users/api/deletion-requests';
import { ProcessDeletionDialog } from '@/features/users/components/process-deletion-dialog';
import type { DeletionRequest } from '@/features/users/types';
import { useCursorParam } from '@/hooks/use-cursor-param';
import { formatDateTime, shortId } from '@/lib/utils/format';

type RequestWithEmail = DeletionRequest & { email: string };

function hasEmail(request: DeletionRequest): request is RequestWithEmail {
  return request.email !== null && request.email !== '';
}

export default function DeletionRequestsPage() {
  const { cursor, setCursor } = useCursorParam();
  const query = useDeletionRequests(cursor);
  const [selected, setSelected] = useState<RequestWithEmail | null>(null);
  const [deletedEmail, setDeletedEmail] = useState<string | null>(null);

  const columns: DataTableColumn<DeletionRequest>[] = [
    {
      id: 'user',
      header: 'Account',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold">{row.email ?? 'No email on record'}</span>
          <span className="text-caption text-muted-foreground" title={row.userId}>
            {row.displayName ?? 'No display name'} · {shortId(row.userId)}
          </span>
        </div>
      ),
    },
    {
      id: 'requested',
      header: 'Requested',
      cell: (row) => formatDateTime(row.deletionRequestedAt),
    },
    { id: 'joined', header: 'Joined', cell: (row) => formatDateTime(row.createdAt) },
    {
      id: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'text-end',
      cell: (row) =>
        hasEmail(row) ? (
          <Button
            variant="destructive"
            onClick={() => {
              setDeletedEmail(null);
              setSelected(row);
            }}
          >
            Process deletion
          </Button>
        ) : (
          <span className="text-caption text-muted-foreground">Needs an email to confirm</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Deletion requests"
        description="Accounts whose owners asked for them to be deleted, oldest first."
      />
      <div className="flex flex-col gap-4">
        {deletedEmail ? (
          <Alert variant="success">
            <AlertDescription>
              {deletedEmail} was deleted. The action is in the{' '}
              <Link to="/audit-log" className="font-semibold text-primary underline">
                audit log
              </Link>
              .
            </AlertDescription>
          </Alert>
        ) : null}
        <DataTable
          label="Deletion requests"
          columns={columns}
          rows={query.data?.data}
          getRowId={(row) => row.userId}
          isLoading={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          emptyTitle="No deletion requests"
          emptyDescription="When a member asks to delete their account, it shows up here."
          pagination={{
            isFirstPage: cursor === undefined,
            hasNextPage: Boolean(query.data?.meta.nextCursor),
            onFirstPage: () => setCursor(null),
            onNextPage: () => setCursor(query.data?.meta.nextCursor ?? null),
          }}
        />
      </div>
      <ProcessDeletionDialog
        request={selected}
        onClose={() => setSelected(null)}
        onDeleted={(request) => {
          setSelected(null);
          setDeletedEmail(request.email);
        }}
      />
    </>
  );
}
