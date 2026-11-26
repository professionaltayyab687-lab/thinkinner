import type { z } from 'zod';

import type { CONSENT_KEYS, consentVersionSchema } from '@/features/onboarding/schemas';

export type ConsentKey = (typeof CONSENT_KEYS)[number];
export type ConsentVersion = z.infer<typeof consentVersionSchema>;
export type PrivacyValues = Record<ConsentKey, boolean>;

export type OnboardingStep = 'about' | 'language' | 'intents' | 'privacy';

/** `full`: first-time onboarding. `reconsent`: onboarding is done, but a required consent is out of date. */
export type OnboardingMode = 'full' | 'reconsent';
