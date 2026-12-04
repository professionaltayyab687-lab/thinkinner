import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { auditKeys } from '@/features/audit';
import {
  adminProfessionalDetailSchema,
  adminProfessionalSchema,
  pendingCountSchema,
} from '@/features/professionals/schemas';
import type {
  AdminProfessional,
  InviteForm,
  VerificationAction,
  VerificationStatus,
} from '@/features/professionals/types';
import { apiFetch, apiFetchList } from '@/lib/api';

export const professionalKeys = {
  all: ['professionals'] as const,
  list: (status: VerificationStatus | undefined, cursor: string | undefined) =>
    [...professionalKeys.all, 'list', status ?? null, cursor ?? null] as const,
  detail: (id: string) => [...professionalKeys.all, 'detail', id] as const,
  pendingCount: () => [...professionalKeys.all, 'pending-count'] as const,
};

/** Profiles, newest first (`GET /admin/professionals`). */
export function useAdminProfessionals(
  status: VerificationStatus | undefined,
  cursor: string | undefined,
) {
  return useQuery({
    queryKey: professionalKeys.list(status, cursor),
    queryFn: ({ signal }) =>
      apiFetchList('/admin/professionals', {
        schema: adminProfessionalSchema,
        query: { status, cursor },
        signal,
      }),
  });
}

export function useAdminProfessional(id: string) {
  return useQuery({
    queryKey: professionalKeys.detail(id),
    queryFn: ({ signal }) =>
      apiFetch(`/admin/professionals/${encodeURIComponent(id)}`, {
        schema: adminProfessionalDetailSchema,
        signal,
      }),
  });
}

/** Profiles waiting for review, for the sidebar. */
export function usePendingProfessionalCount() {
  return useQuery({
    queryKey: professionalKeys.pendingCount(),
    queryFn: ({ signal }) =>
      apiFetch('/admin/professionals/pending-count', { schema: pendingCountSchema, signal }),
    staleTime: 60_000,
  });
}

function useInvalidateProfessionals() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: professionalKeys.all }),
      queryClient.invalidateQueries({ queryKey: auditKeys.all }),
    ]);
  };
}

/** Sends the invite (`POST /admin/professionals/invite`); audited. */
export function useInviteProfessional() {
  const invalidate = useInvalidateProfessionals();
  return useMutation({
    mutationFn: (body: InviteForm): Promise<AdminProfessional> =>
      apiFetch('/admin/professionals/invite', {
        method: 'POST',
        body,
        schema: adminProfessionalSchema,
      }),
    onSettled: invalidate,
  });
}

/** Verify, reject or suspend with internal notes; audited. */
export function useReviewProfessional(id: string) {
  const invalidate = useInvalidateProfessionals();
  return useMutation({
    mutationFn: ({
      action,
      notes,
    }: {
      action: VerificationAction;
      notes: string;
    }): Promise<AdminProfessional> =>
      apiFetch(`/admin/professionals/${encodeURIComponent(id)}/${action}`, {
        method: 'POST',
        body: { notes: notes.trim() || null },
        schema: adminProfessionalSchema,
      }),
    onSettled: invalidate,
  });
}
