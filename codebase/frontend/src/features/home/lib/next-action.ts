import type { OnboardingIntent } from '@/constants/profile';
import { suggestionHref, type JourneySuggestion } from '@/features/journey';
import type { LessonProgress, LessonSummary } from '@/features/learn';

/** Message keys under `home.nextAction`; each has `title`, `description` and `cta`. */
export type NextActionKey =
  | 'continueLesson'
  | 'fromCheckin'
  | 'startLearning'
  | 'understandFeelings'
  | 'tryPractice'
  | 'easeStress'
  | 'beforeProfessional'
  | 'explore';

export type NextAction = {
  key: NextActionKey;
  href: string;
  /** Content title, passed to the messages as `{title}` (continue/check-in actions only). */
  title?: string;
};

export type UnfinishedLesson = Pick<LessonSummary, 'slug' | 'title'>;

type NextActionInput = {
  intents: readonly OnboardingIntent[];
  unfinishedLesson?: UnfinishedLesson | null;
  /** `GET /me/journey` suggestions; only those based on the latest check-in are used here. */
  suggestions?: readonly Pick<JourneySuggestion, 'kind' | 'slug' | 'title' | 'reason'>[];
};

/** Intents in the order they decide the suggestion: explicit "learn"/"practise" choices win. */
const INTENT_ACTIONS: readonly (readonly [OnboardingIntent, NextAction])[] = [
  ['learn', { key: 'startLearning', href: '/learn' }],
  ['practise', { key: 'tryPractice', href: '/tools' }],
  ['manage_stress', { key: 'easeStress', href: '/tools' }],
  ['understand_feelings', { key: 'understandFeelings', href: '/learn' }],
  // The directory opens in M6; until then, point to learning about kinds of support.
  ['find_professional', { key: 'beforeProfessional', href: '/learn' }],
  ['exploring', { key: 'explore', href: '/learn' }],
];

const DEFAULT_ACTION: NextAction = { key: 'explore', href: '/learn' };

/**
 * The single next step on home, in priority order: continue an unfinished lesson, then the
 * suggestion from the latest check-in, then the onboarding intents.
 */
export function nextAction({ intents, unfinishedLesson, suggestions = [] }: NextActionInput): NextAction {
  if (unfinishedLesson) {
    return {
      key: 'continueLesson',
      href: `/learn/lesson/${encodeURIComponent(unfinishedLesson.slug)}`,
      title: unfinishedLesson.title,
    };
  }

  const fromCheckin = suggestions.find((s) => s.reason === 'checkin_tag');
  if (fromCheckin) {
    return { key: 'fromCheckin', href: suggestionHref(fromCheckin), title: fromCheckin.title };
  }

  for (const [intent, action] of INTENT_ACTIONS) {
    if (intents.includes(intent)) return action;
  }
  return DEFAULT_ACTION;
}

/** The most recently opened lesson that is started but not completed and still published. */
export function findUnfinishedLesson(
  progress: readonly LessonProgress[],
  lessons: readonly Pick<LessonSummary, 'id' | 'slug' | 'title'>[],
): UnfinishedLesson | null {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const started = progress
    .filter((p) => p.status === 'started' && byId.has(p.lessonId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const latest = started[0];
  if (!latest) return null;
  const lesson = byId.get(latest.lessonId);
  return lesson ? { slug: lesson.slug, title: lesson.title } : null;
}
