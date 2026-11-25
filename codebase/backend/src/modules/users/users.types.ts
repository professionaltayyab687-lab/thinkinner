import type { Locale } from '../../shared/constants/locales.js';
import type { Role } from '../../shared/constants/roles.js';

export type Profile = {
  id: string;
  displayName: string | null;
  preferredLocale: Locale;
  savePrivateEntries: boolean;
  onboardingCompletedAt: string | null;
  deletionRequestedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProfileUpdate = Partial<
  Pick<Profile, 'displayName' | 'preferredLocale' | 'savePrivateEntries'>
>;

export type Me = Profile & { roles: Role[] };
