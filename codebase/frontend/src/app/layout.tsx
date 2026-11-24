import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { getLocale, getTranslations } from 'next-intl/server';

import { cn } from '@/lib/utils/cn';
import { AppProviders } from '@/providers/app-providers';
import '@/styles/globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common');
  return {
    title: t('meta.title'),
    description: t('meta.description'),
  };
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={cn(inter.variable, 'h-full')}>
      <body className="flex min-h-full flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
