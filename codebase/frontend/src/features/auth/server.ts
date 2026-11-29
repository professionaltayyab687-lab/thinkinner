// Server only (reads the Supabase cookies). Not exported from `index.ts`, so client code never
// pulls in server-only modules.
import { cache } from 'react';

import { currentUserSchema } from '@/features/auth/schemas';
import type { CurrentUser } from '@/features/auth/types';
import { serverApiFetch } from '@/lib/api/server';

/**
 * `GET /users/me` for this request, deduplicated with React `cache`, so several server
 * components in one request make a single call. Throws `ApiError` like `serverApiFetch`.
 */
export const getServerCurrentUser = cache(
  (): Promise<CurrentUser> => serverApiFetch('/users/me', { schema: currentUserSchema }),
);
