import { lessonSchema, lessonSummarySchema, topicSchema } from '@/features/learn/schemas';
import type { Lesson, LessonSummary, Topic } from '@/features/learn/types';
import { apiFetch, apiFetchList, isApiError } from '@/lib/api';

// Public catalogue reads for server components. No token: the API serves published content only.

export function fetchTopics(): Promise<Topic[]> {
  return apiFetch('/topics', { schema: topicSchema.array(), token: null });
}

/** The topic, or null when it does not exist. */
export async function fetchTopic(slug: string): Promise<Topic | null> {
  try {
    return await apiFetch(`/topics/${encodeURIComponent(slug)}`, { schema: topicSchema, token: null });
  } catch (error) {
    if (isApiError(error) && (error.code === 'NOT_FOUND' || error.code === 'VALIDATION_ERROR')) {
      return null;
    }
    throw error;
  }
}

/** Up to 100 published lessons for a topic or a title search. */
export async function fetchLessons(filters: { topic?: string; q?: string }): Promise<LessonSummary[]> {
  const { data } = await apiFetchList('/lessons', {
    schema: lessonSummarySchema,
    query: { topic: filters.topic, q: filters.q, limit: 100 },
    token: null,
  });
  return data;
}

/** The published lesson, or null when it does not exist (or is not published). */
export async function fetchLesson(slug: string): Promise<Lesson | null> {
  try {
    return await apiFetch(`/lessons/${encodeURIComponent(slug)}`, { schema: lessonSchema, token: null });
  } catch (error) {
    if (isApiError(error) && (error.code === 'NOT_FOUND' || error.code === 'VALIDATION_ERROR')) {
      return null;
    }
    throw error;
  }
}
