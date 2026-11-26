import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import type { ProfileLocale } from '@/constants/profile';
import { authKeys, currentUserSchema, type CurrentUser } from '@/features/auth';
import { consentOverviewSchema } from '@/features/settings/schemas';
import type { ConsentOverview } from '@/features/settings/types';
import { apiFetch } from '@/lib/api';

export const settingsKeys = {
  all: ['settings'] as const,
  consents: () => [...settingsKeys.all, 'consents'] as const,
};

/** The caller's consent state and history (`GET /me/consents`). */
export function useConsentOverview() {
  return useQuery({
    queryKey: settingsKeys.consents(),
    queryFn: ({ signal }) => apiFetch('/me/consents', { schema: consentOverviewSchema, signal }),
  });
}

/** Applies `patch` to the cached profile and returns the previous value for rollback. */
async function patchCachedUser(
  queryClient: QueryClient,
  patch: Partial<CurrentUser>,
): Promise<CurrentUser | undefined> {
  await queryClient.cancelQueries({ queryKey: authKeys.me() });
  const previous = queryClient.getQueryData<CurrentUser>(authKeys.me());
  if (previous) queryClient.setQueryData<CurrentUser>(authKeys.me(), { ...previous, ...patch });
  return previous;
}

export type UpdateProfileInput = { displayName?: string | null; preferredLocale?: ProfileLocale };

/** `PATCH /users/me`, applied optimistically and rolled back on error. */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      apiFetch('/users/me', { method: 'PATCH', body: input, schema: currentUserSchema }),
    onMutate: async (input) => ({ previous: await patchCachedUser(queryClient, input) }),
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(authKeys.me(), context.previous);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: authKeys.me() }),
  });
}

type PrivateEntriesInput = { version: number; granted: boolean };

/**
 * Turns "save my private notes" on or off by recording the `private_entries_storage` consent.
 * Optimistic for both the profile flag and the consent state; rolled back on error.
 */
export function useSetPrivateEntries() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ version, granted }: PrivateEntriesInput) =>
      apiFetch('/me/consents', {
        method: 'POST',
        body: { key: 'private_entries_storage', version, granted },
      }),
    onMutate: async ({ granted }) => {
      const previousUser = await patchCachedUser(queryClient, { savePrivateEntries: granted });
      await queryClient.cancelQueries({ queryKey: settingsKeys.consents() });
      const previousConsents = queryClient.getQueryData<ConsentOverview>(settingsKeys.consents());
      if (previousConsents) {
        queryClient.setQueryData<ConsentOverview>(settingsKeys.consents(), {
          ...previousConsents,
          current: previousConsents.current.map((state) =>
            state.key === 'private_entries_storage' ? { ...state, granted } : state,
          ),
        });
      }
      return { previousUser, previousConsents };
    },
    onError: (_error, _input, context) => {
      if (context?.previousUser) queryClient.setQueryData(authKeys.me(), context.previousUser);
      if (context?.previousConsents) {
        queryClient.setQueryData(settingsKeys.consents(), context.previousConsents);
      }
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
        queryClient.invalidateQueries({ queryKey: settingsKeys.consents() }),
      ]),
  });
}

/** `POST /users/me/deletion-request`. Not optimistic: the dialog waits for the server. */
export function useRequestDeletion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch('/users/me/deletion-request', { method: 'POST', schema: currentUserSchema }),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
    },
  });
}
