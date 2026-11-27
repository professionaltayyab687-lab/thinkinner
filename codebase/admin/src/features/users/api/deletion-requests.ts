import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { auditKeys } from '@/features/audit';
import { deletedUserSchema, deletionRequestSchema } from '@/features/users/schemas';
import type { DeletedUser } from '@/features/users/types';
import { apiFetch, apiFetchList } from '@/lib/api';

export const userKeys = {
  all: ['users'] as const,
  deletionRequests: (cursor: string | undefined) =>
    [...userKeys.all, 'deletion-requests', cursor ?? null] as const,
};

/** Accounts whose owners asked for deletion, oldest first (`GET /admin/deletion-requests`). */
export function useDeletionRequests(cursor: string | undefined) {
  return useQuery({
    queryKey: userKeys.deletionRequests(cursor),
    queryFn: ({ signal }) =>
      apiFetchList('/admin/deletion-requests', {
        schema: deletionRequestSchema,
        query: { cursor },
        signal,
      }),
  });
}

/** Deletes a requested account (`POST /admin/users/:id/delete`); the server audits it. */
export function useProcessDeletion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string): Promise<DeletedUser> =>
      apiFetch(`/admin/users/${encodeURIComponent(userId)}/delete`, {
        method: 'POST',
        schema: deletedUserSchema,
      }),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.all }),
        queryClient.invalidateQueries({ queryKey: auditKeys.all }),
      ]);
    },
  });
}
