import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';

import { QueryProvider } from '@/providers/query-provider';

/** Server component: NextIntlClientProvider picks up the (English) messages from `i18n/request.ts`. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <NextIntlClientProvider>
      <QueryProvider>{children}</QueryProvider>
    </NextIntlClientProvider>
  );
}
