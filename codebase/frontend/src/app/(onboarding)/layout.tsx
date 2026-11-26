import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';

/** Outside `(consumer)`, so the onboarding gate there never redirects in a loop. */
export default async function OnboardingLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('common');

  return (
    <main className="flex flex-1 flex-col py-8 lg:py-12">
      <Container className="flex justify-center">
        <div className="flex w-full max-w-reading flex-col gap-8">
          <p className="text-h4 font-semibold text-heading">{t('appName')}</p>
          {children}
        </div>
      </Container>
    </main>
  );
}
