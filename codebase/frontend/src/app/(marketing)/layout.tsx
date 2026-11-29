import type { ReactNode } from 'react';

import { PublicFooter } from '@/components/layout/public-shell/public-footer';
import { PublicHeader } from '@/components/layout/public-shell/public-header';

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicHeader />
      <main id="main-content" className="flex flex-1 flex-col">
        {children}
      </main>
      <PublicFooter />
    </>
  );
}
