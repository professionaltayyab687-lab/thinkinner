import type { OnboardingIntent } from '@/constants/profile';

/** Message keys under `home.nextAction`; each has `title`, `description` and `cta`. */
export type NextActionKey =
  | 'startLearning'
  | 'understandFeelings'
  | 'tryPractice'
  | 'easeStress'
  | 'beforeProfessional'
  | 'explore';

export type NextAction = {
  key: NextActionKey;
  href: '/learn' | '/tools';
};

type NextActionInput = {
  intents: readonly OnboardingIntent[];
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
 * The single next step on home. Pure, so later milestones can add inputs (lesson progress in M4,
 * check-ins in M5) without touching the UI.
 */
export function nextAction({ intents }: NextActionInput): NextAction {
  for (const [intent, action] of INTENT_ACTIONS) {
    if (intents.includes(intent)) return action;
  }
  return DEFAULT_ACTION;
}
