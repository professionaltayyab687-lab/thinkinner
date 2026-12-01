import type { JourneySuggestion } from '@/features/journey/types';

/** Where a suggestion leads in the app. */
export function suggestionHref(suggestion: Pick<JourneySuggestion, 'kind' | 'slug'>): string {
  const slug = encodeURIComponent(suggestion.slug);
  switch (suggestion.kind) {
    case 'lesson':
      return `/learn/lesson/${slug}`;
    case 'topic':
      return `/learn/${slug}`;
    case 'exercise':
      return `/tools/${slug}`;
  }
}
