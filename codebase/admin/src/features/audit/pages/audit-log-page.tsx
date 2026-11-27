import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { DataTable, type DataTableColumn } from '@/components/shared/data-table';
import { useAuditLogs } from '@/features/audit/api/audit-logs';
import { AuditFilters } from '@/features/audit/components/audit-filters';
import { FILTER_KEYS, filtersFromParams, toApiFilters } from '@/features/audit/lib/filters';
import type { AuditFiltersForm } from '@/features/audit/schemas';
import type { AuditLog } from '@/features/audit/types';
import { useCursorParam } from '@/hooks/use-cursor-param';
import { formatDateTime, shortId } from '@/lib/utils/format';

function IdCell({ id, fallback }: { id: string | null; fallback: string }) {
  if (!id) return <span className="text-muted-foreground">{fallback}</span>;
  return (
    <span className="text-caption" title={id}>
      {shortId(id)}
    </span>
  );
}

function MetadataCell({ metadata }: { metadata: Record<string, unknown> }) {
  const entries = Object.entries(metadata);
  if (entries.length === 0) return <span className="text-muted-foreground">None</span>;
  return (
    <dl className="flex flex-col gap-1 text-caption">
      {entries.map(([key, value]) => (
        <div key={key} className="flex gap-2">
          <dt className="text-muted-foreground">{key}</dt>
          <dd className="break-all">
            {typeof value === 'string' ? value : JSON.stringify(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const columns: DataTableColumn<AuditLog>[] = [
  { id: 'when', header: 'When', cell: (row) => formatDateTime(row.createdAt) },
  {
    id: 'action',
    header: 'Action',
    cell: (row) => <span className="text-caption">{row.action}</span>,
  },
  { id: 'actor', header: 'Actor', cell: (row) => <IdCell id={row.actorId} fallback="System" /> },
  {
    id: 'target',
    header: 'Target',
    cell: (row) => (
      <div className="flex flex-col">
        <span>{row.targetType}</span>
        <IdCell id={row.targetId} fallback="None" />
      </div>
    ),
  },
  { id: 'details', header: 'Details', cell: (row) => <MetadataCell metadata={row.metadata} /> },
];

export default function AuditLogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { cursor, setCursor } = useCursorParam();
  const formValues = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const apiFilters = useMemo(() => toApiFilters(formValues), [formValues]);
  const query = useAuditLogs(apiFilters, cursor);

  function applyFilters(next: AuditFiltersForm) {
    setSearchParams(() => {
      // A new filter starts from the first page, so the cursor is dropped.
      const params = new URLSearchParams();
      for (const key of FILTER_KEYS) {
        if (next[key]) params.set(key, next[key]);
      }
      return params;
    });
  }

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Who did what and when, newest first. Entries cannot be changed."
      />
      <div className="flex flex-col gap-6">
        <AuditFilters value={formValues} onApply={applyFilters} />
        <DataTable
          label="Audit log"
          columns={columns}
          rows={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          emptyTitle="No audit entries"
          emptyDescription="No entries match these filters."
          pagination={{
            isFirstPage: cursor === undefined,
            hasNextPage: Boolean(query.data?.meta.nextCursor),
            onFirstPage: () => setCursor(null),
            onNextPage: () => setCursor(query.data?.meta.nextCursor ?? null),
          }}
        />
      </div>
    </>
  );
}
