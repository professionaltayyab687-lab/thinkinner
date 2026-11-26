import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import { insertAuditLogAsService, listAuditLogs } from './audit.repository.js';
import type { AuditEntryInput, AuditLog, AuditLogFilters } from './audit.types.js';

/**
 * Writes an audit entry. Call it after the audited action succeeds. Metadata must never hold
 * sensitive content (see AuditMetadata).
 */
export async function recordAudit(entry: AuditEntryInput): Promise<void> {
  await insertAuditLogAsService(entry);
}

export async function listAuditLogPage(
  ctx: RequestContext,
  filters: AuditLogFilters,
  page: PageRequest,
): Promise<{ items: AuditLog[]; nextCursor: string | null }> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listAuditLogs(ctx.db, filters, { limit: page.limit, after });
  return toPage(rows, page.limit, (row) => ({ at: row.createdAt, id: row.id }));
}
