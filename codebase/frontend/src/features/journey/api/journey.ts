'use client';

import { useQuery } from '@tanstack/react-query';

import { journeySchema } from '@/features/journey/schemas';
import { apiFetch } from '@/lib/api';

export const journeyKeys = {
  all: ['journey'] as const,
  summary: () => [...journeyKeys.all, 'summary'] as const,
};

/** The caller's journey: counts, recent activity and suggestions (`GET /me/journey`). */
export function useJourney({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: journeyKeys.summary(),
    queryFn: ({ signal }) => apiFetch('/me/journey', { schema: journeySchema, signal }),
    enabled,
  });
}
