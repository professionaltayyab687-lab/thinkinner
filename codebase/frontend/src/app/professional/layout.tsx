import { Suspense, type ReactNode } from 'react';

import { Container } from '@/components/layout/container';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBanner } from '@/features/portal';
import { PortalGate } from '@/features/portal/server';

/** Professional portal: its own simple frame, outside the consumer shell and onboarding gate. */
export default function ProfessionalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Container className="py-8">
          <Skeleton className="h-64 w-full" />
        </Container>
      }
    >
      <PortalGate>
        <main id="main-content" className="flex flex-1 flex-col pb-12">
          <Container className="flex flex-col pt-4">
            <StatusBanner />
            {children}
          </Container>
        </main>
      </PortalGate>
    </Suspense>
  );
}
