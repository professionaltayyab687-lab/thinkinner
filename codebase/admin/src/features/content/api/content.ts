import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { auditKeys } from '@/features/audit';
import { adminExerciseSchema, adminLessonSchema, topicSchema } from '@/features/content/schemas';
import type {
  AdminExercise,
  AdminLesson,
  ContentFilters,
  EditorialAction,
  ExercisePayload,
  LessonPayload,
} from '@/features/content/types';
import { apiFetch, apiFetchList } from '@/lib/api';

export type ContentKind = 'lessons' | 'exercises';

export const contentKeys = {
  all: ['content'] as const,
  topics: () => [...contentKeys.all, 'topics'] as const,
  list: (kind: ContentKind, filters: ContentFilters, cursor: string | undefined) =>
    [...contentKeys.all, kind, 'list', filters, cursor ?? null] as const,
  detail: (kind: ContentKind, id: string) => [...contentKeys.all, kind, 'detail', id] as const,
};

/** Topics, in display order (`GET /topics`). */
export function useTopics() {
  return useQuery({
    queryKey: contentKeys.topics(),
    queryFn: ({ signal }) => apiFetch('/topics', { schema: topicSchema.array(), signal }),
    staleTime: 5 * 60_000,
  });
}

function toQuery(filters: ContentFilters, cursor: string | undefined) {
  return {
    status: filters.status,
    topicId: filters.topicId,
    type: filters.type,
    isDemo: filters.isDemo === undefined ? undefined : String(filters.isDemo),
    q: filters.q,
    cursor,
  };
}

/** Lessons, most recently changed first (`GET /admin/lessons`). */
export function useAdminLessons(filters: ContentFilters, cursor: string | undefined) {
  return useQuery({
    queryKey: contentKeys.list('lessons', filters, cursor),
    queryFn: ({ signal }) =>
      apiFetchList('/admin/lessons', {
        schema: adminLessonSchema,
        query: toQuery(filters, cursor),
        signal,
      }),
  });
}

/** Exercises, most recently changed first (`GET /admin/exercises`). */
export function useAdminExercises(filters: ContentFilters, cursor: string | undefined) {
  return useQuery({
    queryKey: contentKeys.list('exercises', filters, cursor),
    queryFn: ({ signal }) =>
      apiFetchList('/admin/exercises', {
        schema: adminExerciseSchema,
        query: { ...toQuery(filters, cursor), limit: 100 },
        signal,
      }),
  });
}

export function useAdminLesson(id: string | undefined) {
  return useQuery({
    queryKey: contentKeys.detail('lessons', id ?? ''),
    queryFn: ({ signal }) =>
      apiFetch(`/admin/lessons/${encodeURIComponent(id ?? '')}`, {
        schema: adminLessonSchema,
        signal,
      }),
    enabled: id !== undefined,
  });
}

export function useAdminExercise(id: string | undefined) {
  return useQuery({
    queryKey: contentKeys.detail('exercises', id ?? ''),
    queryFn: ({ signal }) =>
      apiFetch(`/admin/exercises/${encodeURIComponent(id ?? '')}`, {
        schema: adminExerciseSchema,
        signal,
      }),
    enabled: id !== undefined,
  });
}

/** Refreshes content lists, details and the audit log after any write. */
function useInvalidateContent() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: contentKeys.all }),
      queryClient.invalidateQueries({ queryKey: auditKeys.all }),
    ]);
  };
}

export function useSaveLesson(id: string | undefined) {
  const invalidate = useInvalidateContent();
  return useMutation({
    mutationFn: (payload: LessonPayload): Promise<AdminLesson> =>
      id
        ? apiFetch(`/admin/lessons/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: payload,
            schema: adminLessonSchema,
          })
        : apiFetch('/admin/lessons', { method: 'POST', body: payload, schema: adminLessonSchema }),
    onSuccess: invalidate,
  });
}

export function useSaveExercise(id: string | undefined) {
  const invalidate = useInvalidateContent();
  return useMutation({
    mutationFn: (payload: ExercisePayload): Promise<AdminExercise> => {
      if (!id) {
        return apiFetch('/admin/exercises', {
          method: 'POST',
          body: payload,
          schema: adminExerciseSchema,
        });
      }
      // The type is fixed after creation, so it is not sent on update.
      return apiFetch(`/admin/exercises/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: {
          slug: payload.slug,
          title: payload.title,
          summary: payload.summary,
          durationMinutes: payload.durationMinutes,
          isDemo: payload.isDemo,
          steps: payload.steps,
        },
        schema: adminExerciseSchema,
      });
    },
    onSuccess: invalidate,
  });
}

/** Submit, publish, archive or restore (`POST /admin/<kind>/:id/<action>`); audited. */
export function useEditorialAction(kind: ContentKind, id: string) {
  const invalidate = useInvalidateContent();
  return useMutation({
    mutationFn: (action: EditorialAction): Promise<unknown> =>
      apiFetch(`/admin/${kind}/${encodeURIComponent(id)}/${action}`, { method: 'POST' }),
    onSettled: invalidate,
  });
}

/** Soft delete (`DELETE /admin/<kind>/:id`); audited. */
export function useDeleteContent(kind: ContentKind, id: string) {
  const invalidate = useInvalidateContent();
  return useMutation({
    mutationFn: (): Promise<unknown> =>
      apiFetch(`/admin/${kind}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSettled: invalidate,
  });
}
