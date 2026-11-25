import { useQuery } from '@tanstack/react-query';

import { currentUserSchema } from '@/features/auth/schemas';
import type { CurrentUser } from '@/features/auth/types';
import { apiFetch } from '@/lib/api';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export function fetchCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  return apiFetch('/users/me', { schema: currentUserSchema, signal });
}

/** The signed-in user's profile and roles (`GET /users/me`). */
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => fetchCurrentUser(signal),
  });
}
