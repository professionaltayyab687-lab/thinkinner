import type { Journey } from '@/features/journey/types';

type Activity = Journey['recentActivity'][number];

/** Where a recent activity item leads, or null (check-ins, removed content). */
export function activityHref(activity: Pick<Activity, 'type' | 'slug'>): string | null {
  if (!activity.slug) return null;
  const slug = encodeURIComponent(activity.slug);
  switch (activity.type) {
    case 'lesson_completed':
      return `/learn/lesson/${slug}`;
    case 'exercise_completed':
      return `/tools/${slug}`;
    default:
      return null;
  }
}
