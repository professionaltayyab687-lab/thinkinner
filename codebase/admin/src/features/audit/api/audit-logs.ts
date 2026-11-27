import { useQuery } from '@tanstack/react-query';

import { auditLogSchema } from '@/features/audit/schemas';
import type { AuditLogFilters } from '@/features/audit/types';
import { apiFetchList } from '@/lib/api';

export const auditKeys = {
  all: ['audit'] as const,
  list: (filters: AuditLogFilters, cursor: string | undefined) =>
    [...auditKeys.all, 'list', filters, cursor ?? null] as const,
};

/** Audit entries, newest first (`GET /admin/audit-logs`). */
export function useAuditLogs(filters: AuditLogFilters, cursor: string | undefined) {
  return useQuery({
    queryKey: auditKeys.list(filters, cursor),
    queryFn: ({ signal }) =>
      apiFetchList('/admin/audit-logs', {
        schema: auditLogSchema,
        query: { ...filters, cursor },
        signal,
      }),
  });
}
