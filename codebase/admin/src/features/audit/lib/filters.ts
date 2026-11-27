import { auditFiltersSchema, type AuditFiltersForm } from '@/features/audit/schemas';
import type { AuditLogFilters } from '@/features/audit/types';

export const FILTER_KEYS = ['action', 'actorId', 'from', 'to'] as const;

export const EMPTY_FILTERS: AuditFiltersForm = { action: '', actorId: '', from: '', to: '' };

/** Reads the filter form values from the URL; invalid params fall back to empty filters. */
export function filtersFromParams(params: URLSearchParams): AuditFiltersForm {
  const raw = {
    action: params.get('action') ?? '',
    actorId: params.get('actorId') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
  };
  const parsed = auditFiltersSchema.safeParse(raw);
  return parsed.success ? parsed.data : EMPTY_FILTERS;
}

/** Start or end of a local calendar day as an ISO timestamp (inclusive range on the API). */
function dayBoundary(date: string, end: boolean): string {
  return new Date(`${date}T${end ? '23:59:59.999' : '00:00:00.000'}`).toISOString();
}

/** Converts form values to API query values (empty fields dropped). */
export function toApiFilters(form: AuditFiltersForm): AuditLogFilters {
  return {
    action: form.action || undefined,
    actorId: form.actorId || undefined,
    from: form.from ? dayBoundary(form.from, false) : undefined,
    to: form.to ? dayBoundary(form.to, true) : undefined,
  };
}
