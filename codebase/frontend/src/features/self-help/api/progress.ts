'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  completionSummarySchema,
  exerciseCompletionSchema,
  privateEntrySchema,
} from '@/features/self-help/schemas';
import type { PrivateEntryInput } from '@/features/self-help/types';
import { apiFetch } from '@/lib/api';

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
