import type { LessonProgress } from '@/features/learn/types';

/** Whether `lessonId` is completed in the caller's progress list. */
export function isLessonCompleted(progress: readonly LessonProgress[] | undefined, lessonId: string): boolean {
  return progress?.some((p) => p.lessonId === lessonId && p.status === 'completed') ?? false;
}
