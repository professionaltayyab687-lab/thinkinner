import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { LifeBuoyIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { URGENT_HELP_PATH } from '@/config/routes';

import { BottomNav } from '@/components/layout/consumer-shell/bottom-nav';
import { ConsumerHeader } from '@/components/layout/consumer-shell/consumer-header';

export const MAIN_CONTENT_ID = 'main-content';

/** Signed-in app frame: skip link, header, `<main>` and the mobile bottom navigation. */
/**
 * Static header shown while the navigation (which reads the URL) streams in on dynamic routes.
 * Keeps the wordmark and the urgent help link, so help is reachable from the first paint.
 */
async function HeaderFallback() {
  const [t, tCommon] = await Promise.all([getTranslations('shell'), getTranslations('common')]);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <Container className="flex min-h-16 items-center gap-4">
        <Link href="/home" className="rounded-sm text-h4 font-semibold text-heading">
          {tCommon('appName')}
        </Link>
        <Link
          href={URGENT_HELP_PATH}
          className="ms-auto flex min-h-11 items-center gap-2 rounded-sm px-3 text-button font-semibold text-primary hover:bg-accent"
        >
          <LifeBuoyIcon className="size-5" aria-hidden="true" />
          {t('nav.urgentHelp')}
        </Link>
      </Container>
    </header>
  );
}

export async function ConsumerShell({ children }: { children: ReactNode }) {
  const t = await getTranslations('shell');

  return (
    <>
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-card focus:px-4 focus:py-3 focus:text-button focus:font-semibold focus:text-primary focus:shadow-dialog"
      >
        {t('skipToContent')}
      </a>
      {/* The navigation reads the pathname, which dynamic routes only know at request time. */}
      <Suspense fallback={<HeaderFallback />}>
        <ConsumerHeader />
      </Suspense>
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex flex-1 flex-col pb-16 outline-none lg:pb-0">
        {children}
      </main>
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
