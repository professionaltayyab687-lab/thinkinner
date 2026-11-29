import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { getTranslations } from 'next-intl/server';

import { locale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';
import { AppProviders } from '@/providers/app-providers';
import '@/styles/globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common');
  // Page titles stay generic ("About", "Settings"): browser tabs must never reveal wellbeing content.
  return {
    title: { default: t('meta.title'), template: `%s · ${t('appName')}` },
    description: t('meta.description'),
    openGraph: {
      type: 'website',
      siteName: t('appName'),
      title: t('meta.title'),
      description: t('meta.description'),
    },
  };
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={locale} className={cn(inter.variable, 'h-full')}>
      <body className="flex min-h-full flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
