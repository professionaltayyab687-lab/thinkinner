/** Values of the `profiles.onboarding_intents` check constraint (consent_and_audit migration). */
export const ONBOARDING_INTENTS = [
  'understand_feelings',
  'manage_stress',
  'learn',
  'practise',
  'find_professional',
  'exploring',
] as const;

export type OnboardingIntent = (typeof ONBOARDING_INTENTS)[number];
