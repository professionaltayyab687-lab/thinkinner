import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/app/providers/auth-provider';
import { currentUserSchema } from '@/features/auth/schemas';
import type { CurrentUser } from '@/features/auth/types';
import { apiFetch } from '@/lib/api';

export const authKeys = {
  all: ['auth'] as const,
  /** Keyed by user id so another account never reads cached data. */
  me: (userId: string | null) => [...authKeys.all, 'me', userId] as const,
};

export function fetchCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  return apiFetch('/users/me', { schema: currentUserSchema, signal });
}

/** The signed-in user's profile and roles (`GET /users/me`). Idle while signed out. */
export function useCurrentUser() {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  return useQuery({
    queryKey: authKeys.me(userId),
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    enabled: userId !== null,
  });
}
