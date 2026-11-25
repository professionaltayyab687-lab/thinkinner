import type { ReactNode } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('common');

  return (
    <main className="flex flex-1 flex-col items-center py-12 lg:py-16">
      <Container className="flex justify-center">
        <div className="flex w-full max-w-md flex-col gap-8">
          <Link href="/" className="self-center text-h3 font-semibold text-heading">
            {t('appName')}
          </Link>
          {children}
        </div>
      </Container>
    </main>
  );
}
