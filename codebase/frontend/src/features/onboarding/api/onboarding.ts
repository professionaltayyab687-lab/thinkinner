import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProfileLocale, OnboardingIntent } from '@/constants/profile';
import { authKeys, currentUserSchema, type CurrentUser } from '@/features/auth';
import { consentRecordSchema } from '@/features/onboarding/schemas';
import type { ConsentKey } from '@/features/onboarding/types';
import { apiFetch } from '@/lib/api';

type ConsentDecision = { key: ConsentKey; version: number; granted: boolean };

export type FinishOnboardingInput = {
  consents: ConsentDecision[];
  /** Present in full onboarding; re-consent only records consents. */
  answers?: { intents: OnboardingIntent[]; preferredLocale: ProfileLocale };
};

async function finishOnboarding({ consents, answers }: FinishOnboardingInput): Promise<CurrentUser> {
  // Sequential, so a failure stops before onboarding is marked complete. A retry records the
  // consents again, which only appends to the (append-only) history.
  for (const consent of consents) {
    await apiFetch('/me/consents', { method: 'POST', body: consent, schema: consentRecordSchema });
  }
  if (answers) {
    return apiFetch('/users/me/onboarding', {
      method: 'POST',
      body: answers,
      schema: currentUserSchema,
    });
  }
  return apiFetch('/users/me', { schema: currentUserSchema });
}

/** Records the consent decisions, then (full onboarding) saves the answers. */
export function useFinishOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: finishOnboarding,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
    },
  });
}
