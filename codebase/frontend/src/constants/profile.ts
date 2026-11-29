/** Values of `profiles.onboarding_intents` (API `ONBOARDING_INTENTS`). */
export const ONBOARDING_INTENTS = [
  'understand_feelings',
  'manage_stress',
  'learn',
  'practise',
  'find_professional',
  'exploring',
] as const;
export type OnboardingIntent = (typeof ONBOARDING_INTENTS)[number];
