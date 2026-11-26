import { Suspense } from 'react';

import { OnboardingSkeleton } from '@/features/onboarding';
import { OnboardingLoader } from '@/features/onboarding/server';

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingLoader />
    </Suspense>
  );
}
