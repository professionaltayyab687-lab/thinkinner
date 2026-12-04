'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { bookingSchema } from '@/features/bookings/schemas';
import { journeyKeys } from '@/features/journey';
import { apiFetch, apiFetchList } from '@/lib/api';

export const bookingKeys = {
  all: ['bookings'] as const,
  mine: () => [...bookingKeys.all, 'mine'] as const,
};

const PAGE_SIZE = 20;

/** The caller's booking requests, newest request first (`GET /me/bookings`). */
export function useMyBookings() {
  return useInfiniteQuery({
    queryKey: bookingKeys.mine(),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      apiFetchList('/me/bookings', {
        schema: bookingSchema,
        query: { limit: PAGE_SIZE, cursor: pageParam },
        signal,
      }),
    getNextPageParam: (lastPage) => lastPage.meta.nextCursor ?? undefined,
  });
}

/** Requests an open slot (`POST /booking-requests`). */
export function useRequestBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { slotId: string; message: string | null }) =>
      apiFetch('/booking-requests', { method: 'POST', body: input, schema: bookingSchema }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
        queryClient.invalidateQueries({ queryKey: journeyKeys.all }),
      ]),
  });
}

/** Cancels the caller's request. The list is refreshed on failure too (its status may be stale). */
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/booking-requests/${encodeURIComponent(id)}/cancel`, {
        method: 'POST',
        schema: bookingSchema,
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}
