import type { z } from 'zod';

import type { currentUserSchema } from '@/features/auth/schemas';

export type CurrentUser = z.infer<typeof currentUserSchema>;
export type Role = CurrentUser['roles'][number];
