import type { Locale } from '../../shared/constants/locales.js';
import type { OnboardingIntent } from '../../shared/constants/onboarding-intents.js';
import type { Role } from '../../shared/constants/roles.js';
import type { ConsentKey } from '../consent/index.js';

export type Profile = {
  id: string;
  displayName: string | null;
  preferredLocale: Locale;
  savePrivateEntries: boolean;
  onboardingIntents: OnboardingIntent[];
  onboardingCompletedAt: string | null;
  deletionRequestedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `savePrivateEntries` changes only through the `private_entries_storage` consent. */
export type ProfileUpdate = Partial<Pick<Profile, 'displayName' | 'preferredLocale'>>;

export type OnboardingInput = { intents: OnboardingIntent[]; preferredLocale: Locale };

export type Me = Profile & {
  roles: Role[];
  onboardingCompleted: boolean;
  /** Required consent keys the caller still has to accept (latest version). */
  needsConsent: ConsentKey[];
};

export type DeletionRequest = {
  userId: string;
  displayName: string | null;
  deletionRequestedAt: string;
  createdAt: string;
};

/** A deletion request with the account email, so an admin can confirm by typing it. */
export type DeletionRequestWithEmail = DeletionRequest & { email: string | null };
