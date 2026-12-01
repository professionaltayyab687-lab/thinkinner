// Server only (reads the Supabase cookies). Not exported from `index.ts`, so client code never
// pulls in server-only modules.
import { lessonProgressSchema } from '@/features/learn/schemas';
import type { LessonProgress } from '@/features/learn/types';
import { serverApiFetch } from '@/lib/api/server';

/** The caller's lesson progress (`GET /me/lesson-progress`). */
export function fetchMyLessonProgress(): Promise<LessonProgress[]> {
  return serverApiFetch('/me/lesson-progress', { schema: lessonProgressSchema.array() });
}
