import type { z } from 'zod';

import type { auditLogSchema } from '@/features/audit/schemas';

export type AuditLog = z.infer<typeof auditLogSchema>;

/** Filters as sent to the API (dates already converted to ISO timestamps). */
export type AuditLogFilters = {
  action?: string | undefined;
  actorId?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
};
