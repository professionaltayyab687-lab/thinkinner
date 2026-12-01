'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createdCheckinSchema } from '@/features/checkins/schemas';
import type { CheckinInput } from '@/features/checkins/types';
import { journeyKeys } from '@/features/journey';
import { apiFetch } from '@/lib/api';

export const checkinKeys = {
  all: ['checkins'] as const,
};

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
