import type { ReactNode } from 'react';
import { Suspense } from 'react';

import { OnboardingGate } from '@/features/onboarding/server';

/** Signed-in consumer app. Users go to `/onboarding` until it is complete and consents are current. */
export default function ConsumerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <OnboardingGate>{children}</OnboardingGate>
    </Suspense>
  );
}
