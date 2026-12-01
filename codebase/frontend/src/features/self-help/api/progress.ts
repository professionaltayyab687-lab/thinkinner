'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  completionSummarySchema,
  exerciseCompletionSchema,
  privateEntryDetailSchema,
  privateEntrySchema,
} from '@/features/self-help/schemas';
import type { PrivateEntryInput } from '@/features/self-help/types';
import { journeyKeys } from '@/features/journey';
import { apiFetch, apiFetchList } from '@/lib/api';

export const selfHelpKeys = {
  all: ['self-help'] as const,
  completions: () => [...selfHelpKeys.all, 'completions'] as const,
  privateEntries: () => [...selfHelpKeys.all, 'private-entries'] as const,
};

/** How often the caller completed each exercise (`GET /me/exercise-completions`). */
export function useExerciseCompletions() {
  return useQuery({
    queryKey: selfHelpKeys.completions(),
    queryFn: ({ signal }) =>
      apiFetch('/me/exercise-completions', { schema: completionSummarySchema.array(), signal }),
  });
}

/** Records that the caller finished an exercise. Carries no text. */
export function useCompleteExercise(exerciseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/me/exercises/${encodeURIComponent(exerciseId)}/completions`, {
        method: 'POST',
        schema: exerciseCompletionSchema,
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: selfHelpKeys.completions() }),
  });
}

/** Saves a reflection or thought record. Call only when the user chose to save it. */
export function useSavePrivateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PrivateEntryInput) =>
      apiFetch('/me/private-entries', { method: 'POST', body: input, schema: privateEntrySchema }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: selfHelpKeys.privateEntries() }),
  });
}

const ENTRIES_PAGE_SIZE = 20;

/** The caller's saved reflections and thought records, newest first (`GET /me/private-entries`). */
export function usePrivateEntries() {
  return useInfiniteQuery({
    queryKey: selfHelpKeys.privateEntries(),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      apiFetchList('/me/private-entries', {
        schema: privateEntryDetailSchema,
        query: { limit: ENTRIES_PAGE_SIZE, cursor: pageParam },
        signal,
      }),
    getNextPageParam: (lastPage) => lastPage.meta.nextCursor ?? undefined,
  });
}

/** Deletes a saved entry for good; the list and the journey are refreshed. */
export function useDeletePrivateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/me/private-entries/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: selfHelpKeys.privateEntries() }),
        queryClient.invalidateQueries({ queryKey: journeyKeys.all }),
      ]),
  });
}
