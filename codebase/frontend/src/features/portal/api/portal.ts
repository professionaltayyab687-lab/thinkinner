'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { SLOT_DAYS_AHEAD, type NewSlot } from '@/features/portal/lib/slots';
import { incomingRequestSchema, ownProfileSchema, ownSlotSchema } from '@/features/portal/schemas';
import type { RequestAction } from '@/features/portal/types';
import { apiFetch, apiFetchList } from '@/lib/api';

export const portalKeys = {
  all: ['portal'] as const,
  profile: () => [...portalKeys.all, 'profile'] as const,
  slots: () => [...portalKeys.all, 'slots'] as const,
  requests: () => [...portalKeys.all, 'requests'] as const,
  requestList: (status: 'requested' | 'confirmed') => [...portalKeys.requests(), status] as const,
};

const PROFILE_PATH = '/me/professional-profile';

export function useOwnProfile() {
  return useQuery({
    queryKey: portalKeys.profile(),
    queryFn: ({ signal }) => apiFetch(PROFILE_PATH, { schema: ownProfileSchema, signal }),
  });
}

/** Saves the profile and, when `submit` is set, sends it for verification. */
export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ update, submit }: { update: object; submit: boolean }) => {
      const saved = await apiFetch(PROFILE_PATH, {
        method: 'PATCH',
        body: update,
        schema: ownProfileSchema,
      });
      if (!submit) return saved;
      return apiFetch(`${PROFILE_PATH}/submit`, { method: 'POST', schema: ownProfileSchema });
    },
    onSuccess: (profile) => queryClient.setQueryData(portalKeys.profile(), profile),
    // The save may have worked even when the submit failed.
    onError: () => queryClient.invalidateQueries({ queryKey: portalKeys.profile() }),
  });
}

export function useOwnSlots() {
  return useQuery({
    queryKey: portalKeys.slots(),
    queryFn: ({ signal }) => {
      const now = Date.now();
      // Two extra days so a slot at the edge of the window is still listed.
      const to = new Date(now + (SLOT_DAYS_AHEAD + 2) * 24 * 60 * 60 * 1000);
      return apiFetch('/me/availability', {
        schema: ownSlotSchema.array(),
        query: { from: new Date(now).toISOString(), to: to.toISOString() },
        signal,
      });
    },
  });
}

/** Adds slots one by one (one per request) and reports how many were accepted. */
export function useAddSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (slots: NewSlot[]) => {
      let added = 0;
      for (const slot of slots) {
        try {
          await apiFetch('/me/availability', { method: 'POST', body: slot, schema: ownSlotSchema });
          added += 1;
        } catch {
          // An overlap or other refusal skips this week; the rest are still tried.
        }
      }
      return { added, failed: slots.length - added };
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: portalKeys.slots() }),
  });
}

export function useRemoveSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/me/availability/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: portalKeys.slots() }),
  });
}

const PAGE_SIZE = 20;

export function useIncomingRequests(status: 'requested' | 'confirmed') {
  return useInfiniteQuery({
    queryKey: portalKeys.requestList(status),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      apiFetchList('/me/professional/requests', {
        schema: incomingRequestSchema,
        query: { status, limit: PAGE_SIZE, cursor: pageParam },
        signal,
      }),
    getNextPageParam: (lastPage) => lastPage.meta.nextCursor ?? undefined,
  });
}

/** Confirm, decline or complete. Lists and slots refresh even on failure (they may be stale). */
export function useRequestAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: RequestAction }) =>
      apiFetch(`/booking-requests/${encodeURIComponent(id)}/${action}`, {
        method: 'POST',
        schema: incomingRequestSchema,
      }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: portalKeys.requests() }),
        queryClient.invalidateQueries({ queryKey: portalKeys.slots() }),
      ]),
  });
}
