/** Flat metadata only: ids, counts, states. Never sensitive content (notes, chats, health data). */
export type AuditMetadata = Record<string, string | number | boolean | null>;

export type AuditEntryInput = {
  /** null for system actions. */
  actorId: string | null;
  /** `domain.verb`, e.g. `user.deleted` (checked by the table). */
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: AuditMetadata;
};

export type AuditLog = {
  id: string;
  actorId: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type AuditLogFilters = {
  action?: string | undefined;
  actorId?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
};
