'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { checkinSchema, createdCheckinSchema } from '@/features/checkins/schemas';
import type { CheckinInput } from '@/features/checkins/types';
import { journeyKeys } from '@/features/journey';
import { apiFetch, apiFetchList } from '@/lib/api';

export const checkinKeys = {
  all: ['checkins'] as const,
  history: () => [...checkinKeys.all, 'history'] as const,
};

const HISTORY_PAGE_SIZE = 20;

/** The caller's check-ins, newest first, 20 per page (`GET /me/checkins`). */
export function useCheckinHistory() {
  return useInfiniteQuery({
    queryKey: checkinKeys.history(),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      apiFetchList('/me/checkins', {
        schema: checkinSchema,
        query: { limit: HISTORY_PAGE_SIZE, cursor: pageParam },
        signal,
      }),
    getNextPageParam: (lastPage) => lastPage.meta.nextCursor ?? undefined,
  });
}

/** Deletes a check-in for good; the history and the journey counts are refreshed. */
export function useDeleteCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/me/checkins/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: checkinKeys.all }),
        queryClient.invalidateQueries({ queryKey: journeyKeys.all }),
      ]),
  });
}

/** Saves a check-in. The journey (and its suggestions) depends on it, so both are refreshed. */
export function useCreateCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CheckinInput) =>
      apiFetch('/me/checkins', { method: 'POST', body: input, schema: createdCheckinSchema }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: checkinKeys.all }),
        queryClient.invalidateQueries({ queryKey: journeyKeys.all }),
      ]),
  });
}
