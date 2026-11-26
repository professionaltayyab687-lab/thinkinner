import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';

export const listAuditLogsQuerySchema = z
  .object({
    action: z
      .string()
      .max(100)
      .regex(/^[a-z_]+\.[a-z_]+$/, 'Use the form domain.verb')
      .optional(),
    actorId: z.uuid().optional(),
    /** Inclusive range on `createdAt`. */
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
    ...paginationQueryShape,
  })
  .refine((q) => !q.from || !q.to || Date.parse(q.from) <= Date.parse(q.to), {
    message: '`from` must not be after `to`',
    path: ['from'],
  });

export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;

export const auditLogDtoSchema = z.object({
  id: z.uuid(),
  actorId: z.uuid().nullable(),
  action: z.string(),
  targetType: z.string(),
  targetId: z.uuid().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
});

export type AuditLogDto = z.infer<typeof auditLogDtoSchema>;
