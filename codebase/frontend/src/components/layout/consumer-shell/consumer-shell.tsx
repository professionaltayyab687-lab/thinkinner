import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import { BottomNav } from '@/components/layout/consumer-shell/bottom-nav';
import { ConsumerHeader } from '@/components/layout/consumer-shell/consumer-header';

export const MAIN_CONTENT_ID = 'main-content';

/** Signed-in app frame: skip link, header, `<main>` and the mobile bottom navigation. */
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
      <ConsumerHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex flex-1 flex-col pb-16 outline-none lg:pb-0">
        {children}
      </main>
      <BottomNav />
    </>
  );
}
