import { z } from 'zod';

/** One row of `GET /admin/audit-logs`. */
export const auditLogSchema = z.object({
  id: z.uuid(),
  actorId: z.uuid().nullable(),
  action: z.string(),
  targetType: z.string(),
  targetId: z.uuid().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
});

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

/** Filter form; values mirror the URL search params (dates as `YYYY-MM-DD`). */
export const auditFiltersSchema = z
  .object({
    action: z
      .string()
      .trim()
      .max(100)
      .refine((v) => v === '' || /^[a-z_]+\.[a-z_]+$/.test(v), 'Use the form domain.verb'),
    actorId: z
      .string()
      .trim()
      .refine((v) => v === '' || z.uuid().safeParse(v).success, 'Enter a full user id'),
    from: z.string().refine((v) => v === '' || datePattern.test(v), 'Enter a date'),
    to: z.string().refine((v) => v === '' || datePattern.test(v), 'Enter a date'),
  })
  .refine((f) => f.from === '' || f.to === '' || f.from <= f.to, {
    message: 'Start date must not be after end date',
    path: ['from'],
  });

export type AuditFiltersForm = z.infer<typeof auditFiltersSchema>;
