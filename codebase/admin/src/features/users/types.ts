import type { z } from 'zod';

import type { deletedUserSchema, deletionRequestSchema } from '@/features/users/schemas';

export type DeletionRequest = z.infer<typeof deletionRequestSchema>;
export type DeletedUser = z.infer<typeof deletedUserSchema>;
