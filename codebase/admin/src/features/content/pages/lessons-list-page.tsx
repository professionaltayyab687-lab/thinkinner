import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { DataTable, type DataTableColumn } from '@/components/shared/data-table';
import { buttonVariants } from '@/components/ui/button-variants';
import { useAdminLessons } from '@/features/content/api/content';
import { ContentStatusBadge, DemoBadge, ReviewInfo } from '@/features/content/components/content-badges';
import { ContentFilters } from '@/features/content/components/content-filters';
import { filtersFromParams } from '@/features/content/lib/filters';
import type { AdminLesson } from '@/features/content/types';
import { useCursorParam } from '@/hooks/use-cursor-param';
import { formatDateTime } from '@/lib/utils/format';

const columns: DataTableColumn<AdminLesson>[] = [
  {
    id: 'title',
    header: 'Lesson',
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <Link to={`/content/lessons/${row.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
          {row.title}
        </Link>
        <span className="text-caption text-muted-foreground">{row.slug}</span>
      </div>
    ),
  },
  { id: 'topic', header: 'Topic', cell: (row) => row.topic.name },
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

export default function LessonsListPage() {
  const [searchParams] = useSearchParams();
  const { cursor, setCursor } = useCursorParam();
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const query = useAdminLessons({ ...filters, type: undefined }, cursor);

  return (
    <>
      <PageHeader
        title="Lessons"
        description="Draft, review and publish lessons. Only published lessons appear in the app."
        actions={
          <Link to="/content/lessons/new" className={buttonVariants()}>
            New lesson
          </Link>
        }
      />
      <div className="flex flex-col gap-6">
        <ContentFilters kind="lessons" />
        <DataTable
          label="Lessons"
          columns={columns}
          rows={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          emptyTitle="No lessons"
          emptyDescription="No lessons match these filters. Create one to get started."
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
