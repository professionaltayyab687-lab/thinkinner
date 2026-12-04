import type { ReactNode } from 'react';

import { PublicFooter } from '@/components/layout/public-shell/public-footer';
import { PublicHeader } from '@/components/layout/public-shell/public-header';
import { InviteHashRedirect } from '@/features/auth';

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <InviteHashRedirect />
      <PublicHeader />
      <main id="main-content" className="flex flex-1 flex-col">
        {children}
      </main>
      <PublicFooter />
    </>
  );
}
