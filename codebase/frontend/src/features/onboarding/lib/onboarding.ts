import type {
  ConsentKey,
  ConsentVersion,
  OnboardingMode,
  OnboardingStep,
  PrivacyValues,
} from '@/features/onboarding/types';

const FULL_STEPS: readonly OnboardingStep[] = ['about', 'language', 'intents', 'privacy'];
const RECONSENT_STEPS: readonly OnboardingStep[] = ['privacy'];

export function stepsFor(mode: OnboardingMode): readonly OnboardingStep[] {
  return mode === 'full' ? FULL_STEPS : RECONSENT_STEPS;
}

/** Where a signed-in user belongs: `null` when onboarding is done and every required consent is current. */
export function onboardingModeFor(user: {
  onboardingCompleted: boolean;
  needsConsent: readonly string[];
}): OnboardingMode | null {
  if (!user.onboardingCompleted) return 'full';
  return user.needsConsent.length > 0 ? 'reconsent' : null;
}

/**
 * Consent versions to show on the privacy step. Full onboarding shows every key; re-consent shows
 * only the required keys the user still has to accept.
 */
export function visibleConsents(
  versions: readonly ConsentVersion[],
  mode: OnboardingMode,
  needsConsent: readonly string[],
): ConsentVersion[] {
  if (mode === 'full') return [...versions];
  return versions.filter((version) => version.required && needsConsent.includes(version.key));
}

/** One consent record per shown key. Optional keys are recorded as well, granted or not. */
export function consentDecisions(
  shown: readonly ConsentVersion[],
  values: PrivacyValues,
): { key: ConsentKey; version: number; granted: boolean }[] {
  return shown.map(({ key, version }) => ({ key, version, granted: values[key] }));
}
