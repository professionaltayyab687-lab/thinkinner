import { useId, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { DataTable, type DataTableColumn } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { useAdminProfessionals } from '@/features/professionals/api/professionals';
import { InviteDialog } from '@/features/professionals/components/invite-dialog';
import { VerificationBadge } from '@/features/professionals/components/verification-badge';
import { PROFESSIONAL_TYPE_LABEL, VERIFICATION_LABEL } from '@/features/professionals/lib/labels';
import { VERIFICATION_STATUSES } from '@/features/professionals/schemas';
import type { AdminProfessional } from '@/features/professionals/types';
import { useCursorParam } from '@/hooks/use-cursor-param';
import { formatDateTime } from '@/lib/utils/format';

const columns: DataTableColumn<AdminProfessional>[] = [
  {
    id: 'name',
    header: 'Professional',
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <Link
          to={`/professionals/${row.id}`}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {row.displayName}
        </Link>
        <span className="text-caption text-muted-foreground">
          {row.email ?? 'No email on record'}
        </span>
      </div>
    ),
  },
  { id: 'type', header: 'Type', cell: (row) => PROFESSIONAL_TYPE_LABEL[row.professionalType] },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <div className="flex flex-wrap gap-2">
        <VerificationBadge status={row.verificationStatus} />
        {row.isDemo ? <StatusBadge tone="info">DEMO</StatusBadge> : null}
      </div>
    ),
  },
  {
    id: 'verified',
    header: 'Last verified',
    cell: (row) => (row.verifiedAt ? formatDateTime(row.verifiedAt) : 'Never'),
  },
  { id: 'created', header: 'Invited', cell: (row) => formatDateTime(row.createdAt) },
];

export default function ProfessionalsListPage() {
  const id = useId();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { cursor, setCursor } = useCursorParam();
  const status = VERIFICATION_STATUSES.find((s) => s === searchParams.get('status'));
  const query = useAdminProfessionals(status, cursor);
  const [inviting, setInviting] = useState(false);

  return (
    <>
      <PageHeader
        title="Professionals"
        description="Invite professionals and review their profiles. Only verified profiles appear in the app."
        actions={<Button onClick={() => setInviting(true)}>Invite professional</Button>}
      />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 md:max-w-xs">
          <Label htmlFor={`${id}-status`}>Status</Label>
          <NativeSelect
            id={`${id}-status`}
            value={status ?? ''}
            // A new filter starts at the first page (drops the cursor).
            onChange={(event) =>
              setSearchParams(event.target.value ? { status: event.target.value } : {})
            }
          >
            <option value="">All statuses</option>
            {VERIFICATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {VERIFICATION_LABEL[item]}
              </option>
            ))}
          </NativeSelect>
        </div>
        <DataTable
          label="Professionals"
          columns={columns}
          rows={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          emptyTitle="No professionals"
          emptyDescription="No profiles match this status. Invite a professional to get started."
          pagination={{
            isFirstPage: cursor === undefined,
            hasNextPage: Boolean(query.data?.meta.nextCursor),
            onFirstPage: () => setCursor(null),
            onNextPage: () => setCursor(query.data?.meta.nextCursor ?? null),
          }}
        />
      </div>
      {inviting ? (
        <InviteDialog
          onClose={() => setInviting(false)}
          onInvited={(professional) => void navigate(`/professionals/${professional.id}`)}
        />
      ) : null}
    </>
  );
}
