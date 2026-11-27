import type { ReactNode } from 'react';

import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { isApiError } from '@/lib/api';

export type DataTableColumn<T> = {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
};

export type CursorPaginationControls = {
  /** True on the first page (no cursor in the URL). */
  isFirstPage: boolean;
  hasNextPage: boolean;
  onFirstPage: () => void;
  onNextPage: () => void;
};

type DataTableProps<T> = {
  /** Accessible name of the table. */
  label: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[] | undefined;
  getRowId: (row: T) => string;
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
  emptyTitle: ReactNode;
  emptyDescription?: ReactNode;
  pagination?: CursorPaginationControls;
};

const SKELETON_ROWS = 5;

function errorText(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'FORBIDDEN') return 'Your role does not have access to this list.';
    if (error.code === 'VALIDATION_ERROR') return 'The filters or page link are not valid.';
    if (error.code === 'NETWORK_ERROR') return 'Could not reach the server. Check your connection.';
    if (error.requestId) return `Something went wrong. Request id: ${error.requestId}`;
  }
  return 'Something went wrong.';
}

/** Table with loading, error and empty states and first/next-page cursor controls. */
export function DataTable<T>({
  label,
  columns,
  rows,
  getRowId,
  isLoading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  pagination,
}: DataTableProps<T>) {
  if (error) {
    return (
      <Alert variant="error">
        <AlertTitle>Could not load this list</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          <span>{errorText(error)}</span>
          {onRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>
    );
  }

  const isEmpty = !isLoading && (rows?.length ?? 0) === 0;
  const showPagination =
    pagination !== undefined && !(pagination.isFirstPage && !pagination.hasNextPage);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-md border border-border bg-card">
        <Table aria-label={label} aria-busy={isLoading || undefined}>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.id} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index}>
                    {columns.map((column) => (
                      <TableCell key={column.id}>
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows?.map((row) => (
                  <TableRow key={getRowId(row)}>
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {isEmpty ? <EmptyState title={emptyTitle} description={emptyDescription} /> : null}
      </div>
      {pagination && showPagination ? (
        <nav aria-label="Pagination" className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={pagination.onFirstPage}
            disabled={pagination.isFirstPage || isLoading}
          >
            First page
          </Button>
          <Button
            variant="secondary"
            onClick={pagination.onNextPage}
            disabled={!pagination.hasNextPage || isLoading}
          >
            Next page
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
