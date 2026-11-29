import type { ReactNode } from 'react';
import { Suspense } from 'react';

import { ConsumerShell } from '@/components/layout/consumer-shell/consumer-shell';
import { OnboardingGate } from '@/features/onboarding/server';

/**
 * Signed-in consumer app inside the shell (header, navigation). Users go to `/onboarding` until it
 * is complete and consents are current.
 */
export default function ConsumerLayout({ children }: { children: ReactNode }) {
  return (
    <ConsumerShell>
      <Suspense>
        <OnboardingGate>{children}</OnboardingGate>
      </Suspense>
    </ConsumerShell>
  );
}
