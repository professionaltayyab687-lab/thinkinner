import type { Metadata } from 'next';
import { Inter, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from 'next/font/google';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense, type ReactNode } from 'react';

import { directionFor, isLocale, defaultLocale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';
import { AppProviders } from '@/providers/app-providers';
import { DirectionProvider } from '@/providers/direction-provider';
import '@/styles/globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

// Urdu fonts (decisions.md D-009) are not preloaded and their variables are only set for `ur`,
// so other locales never download them.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: '--font-nastaliq',
  subsets: ['arabic'],
  preload: false,
});

const naskh = Noto_Naskh_Arabic({
  variable: '--font-naskh',
  subsets: ['arabic'],
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common');
  return {
    title: t('meta.title'),
    description: t('meta.description'),
  };
}

/** Reads the locale (profile or cookie), so it renders inside the root `<Suspense>`. */
async function LocaleDocument({ children }: { children: ReactNode }) {
  const resolved = await getLocale();
  const locale = isLocale(resolved) ? resolved : defaultLocale;
  const dir = directionFor(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={cn(inter.variable, locale === 'ur' && [nastaliq.variable, naskh.variable], 'h-full')}
    >
      <body className="flex min-h-full flex-col">
        <DirectionProvider dir={dir}>
          <AppProviders>{children}</AppProviders>
        </DirectionProvider>
      </body>
    </html>
  );
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  // The locale comes from cookies (D-007), which is request data under Cache Components.
  return (
    <Suspense>
      <LocaleDocument>{children}</LocaleDocument>
    </Suspense>
  );
}
