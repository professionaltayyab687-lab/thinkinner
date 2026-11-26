/** Locales of `profiles.preferred_locale` (API `LOCALES`). The UI has messages only for `en` so far. */
export const PROFILE_LOCALES = ['en', 'ur', 'ur-Latn'] as const;
export type ProfileLocale = (typeof PROFILE_LOCALES)[number];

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
