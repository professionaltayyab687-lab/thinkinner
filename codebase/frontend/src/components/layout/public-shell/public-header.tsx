import Link from 'next/link';
import { LifeBuoyIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { LOGIN_PATH, REGISTER_PATH, URGENT_HELP_PATH } from '@/config/routes';

/** Header for public pages: wordmark, urgent help, sign in and (from `sm`) get started. */
export async function PublicHeader() {
  const t = await getTranslations('marketing.header');
  const tCommon = await getTranslations('common');

  return (
    <header className="border-b border-border bg-card">
      <Container className="flex min-h-16 items-center gap-2">
        <Link
          href="/"
          aria-label={t('homeLink')}
          className="me-auto rounded-sm text-h4 font-semibold text-heading"
        >
          {tCommon('appName')}
        </Link>
        <Link
          href={URGENT_HELP_PATH}
          className="flex min-h-11 items-center gap-2 rounded-sm px-2 text-button font-semibold text-primary hover:bg-accent sm:px-3"
        >
          <LifeBuoyIcon className="size-5" aria-hidden="true" />
          {t('urgentHelp')}
        </Link>
        <Button asChild variant="ghost" className="px-3">
          <Link href={LOGIN_PATH}>{t('signIn')}</Link>
        </Button>
        <Button asChild variant="secondary" className="hidden sm:inline-flex">
          <Link href={REGISTER_PATH}>{t('getStarted')}</Link>
        </Button>
      </Container>
    </header>
  );
}
