import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { DataTable, type DataTableColumn } from '@/components/shared/data-table';
import { buttonVariants } from '@/components/ui/button-variants';
import { useAdminExercises } from '@/features/content/api/content';
import { ContentStatusBadge, DemoBadge, ReviewInfo } from '@/features/content/components/content-badges';
import { ContentFilters } from '@/features/content/components/content-filters';
import { filtersFromParams } from '@/features/content/lib/filters';
import { TYPE_LABEL } from '@/features/content/lib/labels';
import type { AdminExercise } from '@/features/content/types';
import { useCursorParam } from '@/hooks/use-cursor-param';
import { formatDateTime } from '@/lib/utils/format';

const columns: DataTableColumn<AdminExercise>[] = [
  {
    id: 'title',
    header: 'Exercise',
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <Link to={`/content/exercises/${row.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
          {row.title}
        </Link>
        <span className="text-caption text-muted-foreground">{row.slug}</span>
      </div>
    ),
  },
  { id: 'type', header: 'Type', cell: (row) => TYPE_LABEL[row.type] },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <div className="flex flex-wrap gap-2">
        <ContentStatusBadge status={row.status} />
        {row.isDemo ? <DemoBadge /> : null}
      </div>
    ),
  },
  { id: 'review', header: 'Reviewed', cell: (row) => <ReviewInfo {...row} /> },
  { id: 'updated', header: 'Last changed', cell: (row) => formatDateTime(row.updatedAt) },
];

export default function ExercisesListPage() {
  const [searchParams] = useSearchParams();
  const { cursor, setCursor } = useCursorParam();
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const query = useAdminExercises({ ...filters, topicId: undefined }, cursor);

  return (
    <>
      <PageHeader
        title="Exercises"
        description="Draft, review and publish self-help exercises. Only published exercises appear in Tools."
        actions={
          <Link to="/content/exercises/new" className={buttonVariants()}>
            New exercise
          </Link>
        }
      />
      <div className="flex flex-col gap-6">
        <ContentFilters kind="exercises" />
        <DataTable
          label="Exercises"
          columns={columns}
          rows={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          emptyTitle="No exercises"
          emptyDescription="No exercises match these filters. Create one to get started."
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
