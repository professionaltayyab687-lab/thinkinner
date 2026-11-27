import { z } from 'zod';

/** One row of `GET /admin/deletion-requests`. */
export const deletionRequestSchema = z.object({
  userId: z.uuid(),
  displayName: z.string().nullable(),
  email: z.string().nullable(),
  deletionRequestedAt: z.string(),
  createdAt: z.string(),
});

/** Response of `POST /admin/users/:id/delete`. */
export const deletedUserSchema = z.object({ id: z.uuid(), deleted: z.literal(true) });
