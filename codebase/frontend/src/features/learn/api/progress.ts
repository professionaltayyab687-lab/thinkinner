'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { lessonProgressSchema } from '@/features/learn/schemas';
import type { LessonProgress } from '@/features/learn/types';
import { apiFetch } from '@/lib/api';

export const learnKeys = {
  all: ['learn'] as const,
  progress: () => [...learnKeys.all, 'progress'] as const,
};

/** The caller's lesson progress (`GET /me/lesson-progress`), shared by lists and lesson pages. */
export function useLessonProgress() {
  return useQuery({
    queryKey: learnKeys.progress(),
    queryFn: ({ signal }) =>
      apiFetch('/me/lesson-progress', { schema: lessonProgressSchema.array(), signal }),
  });
}

/** Marks a lesson started (`PUT /me/lessons/:id/progress`), so home can offer to continue it. Never undoes completion. */
export function useStartLesson(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/me/lessons/${encodeURIComponent(lessonId)}/progress`, {
        method: 'PUT',
        body: { status: 'started' },
        schema: lessonProgressSchema,
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: learnKeys.progress() }),
  });
}

/** Marks a lesson complete (`PUT /me/lessons/:id/progress`); optimistic, rolled back on error. */
export function useCompleteLesson(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/me/lessons/${encodeURIComponent(lessonId)}/progress`, {
        method: 'PUT',
        body: { status: 'completed' },
        schema: lessonProgressSchema,
      }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: learnKeys.progress() });
      const previous = queryClient.getQueryData<LessonProgress[]>(learnKeys.progress());
      const now = new Date().toISOString();
      const optimistic: LessonProgress = { lessonId, status: 'completed', completedAt: now, updatedAt: now };
      queryClient.setQueryData<LessonProgress[]>(learnKeys.progress(), [
        optimistic,
        ...(previous ?? []).filter((p) => p.lessonId !== lessonId),
      ]);
      return { previous };
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(learnKeys.progress(), context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: learnKeys.progress() }),
  });
}
