import { z } from 'zod';
import { serviceClient, type UserScopedClient } from '../../integrations/supabase/index.js';
import { InternalError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { AuditEntryInput, AuditLog, AuditLogFilters } from './audit.types.js';

const AUDIT_COLUMNS = 'id, actor_id, action, target_type, target_id, metadata, created_at';

const auditRowSchema = z.object({
  id: z.string(),
  actor_id: z.string().nullable(),
  action: z.string(),
  target_type: z.string(),
  target_id: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  created_at: z.string(),
});

function toAuditLog(row: unknown): AuditLog {
  const r = auditRowSchema.parse(row);
  return {
    id: r.id,
    actorId: r.actor_id,
    action: r.action,
    targetType: r.target_type,
    targetId: r.target_id,
    metadata: r.metadata,
    createdAt: r.created_at,
  };
}

export async function insertAuditLogAsService(entry: AuditEntryInput): Promise<void> {
  // RLS bypass: only service_role may insert audit entries, so callers cannot forge them.
  const { error } = await serviceClient.from('audit_logs').insert({
    actor_id: entry.actorId,
    action: entry.action,
    target_type: entry.targetType,
    target_id: entry.targetId ?? null,
    metadata: entry.metadata ?? {},
  });
  if (error) throw new InternalError(error);
}

/** Newest first. RLS (`audit_logs_select_platform_admin`) limits reads to platform admins. */
export async function listAuditLogs(
  db: UserScopedClient,
  filters: AuditLogFilters,
  page: { limit: number; after: CursorPosition | null },
): Promise<AuditLog[]> {
  let query = db.from('audit_logs').select(AUDIT_COLUMNS);
  if (filters.action) query = query.eq('action', filters.action);
  if (filters.actorId) query = query.eq('actor_id', filters.actorId);
  if (filters.from) query = query.gte('created_at', filters.from);
  if (filters.to) query = query.lte('created_at', filters.to);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.lt."${at}",and(created_at.eq."${at}",id.lt.${id})`);
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toAuditLog);
}
