// Pure helpers for `GET /me/journey`: period boundaries, counts and suggestion rules.
// No I/O here, so the rules are easy to read, explain and test.

import type { OnboardingIntent } from '../../shared/constants/onboarding-intents.js';
import type { CheckinTag } from '../checkins/index.js';

// Periods ---------------------------------------------------------------------

/** Pakistan Standard Time is UTC+5 all year (no daylight saving). */
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

/**
 * Start of the current week (Monday 00:00) and month (1st, 00:00) in Pakistan time, as UTC
 * instants. The product is Pakistan-first, so "this week" follows the local calendar.
 */
export function periodStarts(now: Date): { weekStart: Date; monthStart: Date } {
  const local = new Date(now.getTime() + PKT_OFFSET_MS);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  const daysSinceMonday = (local.getUTCDay() + 6) % 7;
  const weekStartLocal = Date.UTC(year, month, local.getUTCDate() - daysSinceMonday);
  const monthStartLocal = Date.UTC(year, month, 1);
  return {
    weekStart: new Date(weekStartLocal - PKT_OFFSET_MS),
    monthStart: new Date(monthStartLocal - PKT_OFFSET_MS),
  };
}

/** How many of the ISO timestamps fall at or after `since`. */
export function countSince(timestamps: string[], since: Date): number {
  const from = since.getTime();
  return timestamps.filter((t) => Date.parse(t) >= from).length;
}

// Suggestion rules ------------------------------------------------------------

/**
 * Something to suggest, before it is looked up in the catalogue. Slugs refer to published
 * content; a candidate whose content is missing or unpublished is skipped by the service.
 * - `topic_lesson`: the first lesson in the topic the caller has not completed (or the topic
 *   itself when all are done).
 * - `topic`: the topic page.
 * - `exercise`: the exercise.
 */
export type SuggestionCandidate = {
  target: 'topic_lesson' | 'topic' | 'exercise';
  slug: string;
  reason: 'checkin_tag' | 'intent' | 'default';
  /** The tag or intent that triggered the rule; null for the default. */
  basis: CheckinTag | OnboardingIntent | null;
};

/**
 * Rule 1, tags from the latest check-in: each tag points to the closest topic (its first unread
 * lesson) or, where no topic fits, a short exercise.
 */
const TAG_RULES: Record<CheckinTag, Pick<SuggestionCandidate, 'target' | 'slug'>> = {
  // "Studies" maps to the academic pressure topic.
  studies: { target: 'topic_lesson', slug: 'academic-pressure' },
  // "Sleep" maps to the sleep habits topic.
  sleep: { target: 'topic_lesson', slug: 'sleep' },
  // Family and relationships map to the loneliness (connection) topic.
  family: { target: 'topic_lesson', slug: 'loneliness' },
  relationships: { target: 'topic_lesson', slug: 'loneliness' },
  // Work and money worries map to the general stress topic.
  work: { target: 'topic_lesson', slug: 'stress' },
  money: { target: 'topic_lesson', slug: 'stress' },
  // Health has no topic yet: suggest slow breathing, a short exercise that suits most people.
  health: { target: 'exercise', slug: 'slow-breathing' },
  // "Something else": suggest the grounding exercise, which needs no context.
  other: { target: 'exercise', slug: 'five-four-three-two-one' },
};

/**
 * Rule 2, onboarding intents: each points to a topic page (or, for "practise", an exercise).
 * "Find a professional" has no rule until professionals exist (M6).
 */
const INTENT_RULES: Partial<
  Record<OnboardingIntent, Pick<SuggestionCandidate, 'target' | 'slug'>>
> = {
  // "Manage stress" goes straight to the stress topic.
  manage_stress: { target: 'topic', slug: 'stress' },
  // Understanding feelings, learning and exploring start with the stress topic, the broadest one.
  understand_feelings: { target: 'topic', slug: 'stress' },
  learn: { target: 'topic', slug: 'stress' },
  exploring: { target: 'topic', slug: 'stress' },
  // "Practise" asks for something to do, so it suggests an exercise rather than a topic.
  practise: { target: 'exercise', slug: 'slow-breathing' },
};

/** Rule 3, the default: slow breathing, so there is always at least one suggestion. */
const DEFAULT_RULE: SuggestionCandidate = {
  target: 'exercise',
  slug: 'slow-breathing',
  reason: 'default',
  basis: null,
};

/**
 * Candidates in priority order: latest check-in tags first (most recent signal), then
 * onboarding intents, then the default. Duplicates (same topic or exercise) keep their first,
 * highest-priority reason. The service resolves them and keeps the first `MAX_SUGGESTIONS`.
 */
export function buildSuggestionCandidates(input: {
  latestCheckinTags: CheckinTag[];
  intents: OnboardingIntent[];
}): SuggestionCandidate[] {
  const candidates: SuggestionCandidate[] = [
    ...input.latestCheckinTags.map((tag) => ({
      ...TAG_RULES[tag],
      reason: 'checkin_tag' as const,
      basis: tag,
    })),
    ...input.intents.flatMap((intent) => {
      const rule = INTENT_RULES[intent];
      return rule ? [{ ...rule, reason: 'intent' as const, basis: intent }] : [];
    }),
    DEFAULT_RULE,
  ];
  const seen = new Set<string>();
  return candidates.filter((c) => {
    // A topic's lesson and the topic page count as the same suggestion.
    const key = `${c.target === 'exercise' ? 'exercise' : 'topic'}:${c.slug}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const MAX_SUGGESTIONS = 3;
