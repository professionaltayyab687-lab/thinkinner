// Server components only (they read the Supabase cookies). Not exported from `index.ts`, so client
// code never pulls in server-only modules.
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { DEFAULT_SIGNED_IN_PATH, LOGIN_PATH, ONBOARDING_PATH } from '@/config/routes';
import type { CurrentUser } from '@/features/auth';
import { getServerCurrentUser } from '@/features/auth/server';
import { OnboardingFlow } from '@/features/onboarding/components/onboarding-flow';
import { onboardingModeFor } from '@/features/onboarding/lib/onboarding';
import { consentVersionsSchema } from '@/features/onboarding/schemas';
import { isApiError } from '@/lib/api';
import { serverApiFetch } from '@/lib/api/server';

/** `GET /users/me` on the server; an expired or missing session goes to login. */
async function loadCurrentUser(nextPath: string): Promise<CurrentUser> {
  try {
    return await getServerCurrentUser();
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      redirect(`${LOGIN_PATH}?${new URLSearchParams({ next: nextPath }).toString()}`);
    }
    throw error;
  }
}

/**
 * Wraps the `(consumer)` app: sends the user to onboarding until it is complete and every
 * required consent is current. Render inside `<Suspense>` (it reads cookies).
 */
export async function OnboardingGate({ children }: { children: ReactNode }) {
  const user = await loadCurrentUser(DEFAULT_SIGNED_IN_PATH);
  if (onboardingModeFor(user) !== null) redirect(ONBOARDING_PATH);
  return children;
}

/** Loads what the onboarding flow needs; users with nothing left to do go home. */
export async function OnboardingLoader() {
  const [user, versions] = await Promise.all([
    loadCurrentUser(ONBOARDING_PATH),
    serverApiFetch('/consent/versions', { schema: consentVersionsSchema }),
  ]);
  const mode = onboardingModeFor(user);
  if (mode === null) redirect(DEFAULT_SIGNED_IN_PATH);
  return <OnboardingFlow mode={mode} user={user} versions={versions} />;
}
