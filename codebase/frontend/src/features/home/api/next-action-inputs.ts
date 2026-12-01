// Server only: reads the caller's progress through the API with the cookie token.
import type { JourneySuggestion } from '@/features/journey';
import { fetchMyJourney } from '@/features/journey/server';
import { fetchLessons } from '@/features/learn';
import { fetchMyLessonProgress } from '@/features/learn/server';
import { findUnfinishedLesson, type UnfinishedLesson } from '@/features/home/lib/next-action';

export type NextActionInputs = {
  unfinishedLesson: UnfinishedLesson | null;
  suggestions: JourneySuggestion[];
};

/**
 * Progress-based inputs for home's next step. Each part falls back to "none" on failure, so home
 * still shows the intent-based suggestion when the API is unavailable.
 */
export async function fetchNextActionInputs(): Promise<NextActionInputs> {
  const [progress, journey] = await Promise.allSettled([fetchMyLessonProgress(), fetchMyJourney()]);

  let unfinishedLesson: UnfinishedLesson | null = null;
  if (progress.status === 'fulfilled' && progress.value.some((p) => p.status === 'started')) {
    try {
      unfinishedLesson = findUnfinishedLesson(progress.value, await fetchLessons({}));
    } catch {
      unfinishedLesson = null;
    }
  }

  return {
    unfinishedLesson,
    suggestions: journey.status === 'fulfilled' ? journey.value.suggestions : [],
  };
}
