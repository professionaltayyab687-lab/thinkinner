import { CONTENT_STATUSES, EXERCISE_TYPES } from '@/features/content/schemas';
import type { ContentFilters, ContentStatus, ExerciseType } from '@/features/content/types';

export const FILTER_KEYS = ['status', 'topicId', 'type', 'isDemo', 'q'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

function oneOf<T extends string>(values: readonly T[], value: string | null): T | undefined {
  return values.find((v) => v === value);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads list filters from the URL; unknown values are ignored. */
export function filtersFromParams(params: URLSearchParams): ContentFilters {
  const status: ContentStatus | undefined = oneOf(CONTENT_STATUSES, params.get('status'));
  const type: ExerciseType | undefined = oneOf(EXERCISE_TYPES, params.get('type'));
  const topicId = params.get('topicId') ?? '';
  const isDemo = params.get('isDemo');
  const q = (params.get('q') ?? '').trim().slice(0, 100);
  return {
    status,
    type,
    topicId: UUID.test(topicId) ? topicId : undefined,
    isDemo: isDemo === 'true' ? true : isDemo === 'false' ? false : undefined,
    q: q || undefined,
  };
}

/** Writes one filter into the URL; a filter change starts from the first page. */
export function withFilter(
  current: URLSearchParams,
  key: FilterKey,
  value: string | undefined,
): URLSearchParams {
  const params = new URLSearchParams(current);
  params.delete('cursor');
  if (value) params.set(key, value);
  else params.delete(key);
  return params;
}
