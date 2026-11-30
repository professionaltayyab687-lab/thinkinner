import { exerciseSchema } from '@/features/self-help/schemas';
import type { Exercise } from '@/features/self-help/types';
import { apiFetch, apiFetchList, isApiError } from '@/lib/api';

// Public catalogue reads for server components. No token: the API serves published content only.

/** Up to 100 published exercises. */
export async function fetchExercises(): Promise<Exercise[]> {
  const { data } = await apiFetchList('/exercises', {
    schema: exerciseSchema,
    query: { limit: 100 },
    token: null,
  });
  return data;
}

/** The published exercise, or null when it does not exist. */
export async function fetchExercise(slug: string): Promise<Exercise | null> {
  try {
    return await apiFetch(`/exercises/${encodeURIComponent(slug)}`, {
      schema: exerciseSchema,
      token: null,
    });
  } catch (error) {
    if (isApiError(error) && (error.code === 'NOT_FOUND' || error.code === 'VALIDATION_ERROR')) {
      return null;
    }
    throw error;
  }
}
