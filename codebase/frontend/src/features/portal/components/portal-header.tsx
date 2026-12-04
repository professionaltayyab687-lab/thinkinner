'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { URGENT_HELP_PATH } from '@/config/routes';
import { useSignOut } from '@/features/auth';
import { PortalNav } from '@/features/portal/components/portal-nav';

export function PortalHeader({ showConsumerLink }: { showConsumerLink: boolean }) {
  const t = useTranslations('portal');
  const tCommon = useTranslations('common');
  const { signOut, isPending } = useSignOut();

  return (
    <header className="border-b border-border bg-card">
      <Container className="flex flex-col gap-2 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-h4 font-semibold text-heading">
            {tCommon('appName')}{' '}
            <span className="text-body-sm font-normal text-muted-foreground">{t('label')}</span>
          </p>
          <div className="flex flex-wrap items-center gap-1">
            {showConsumerLink ? (
              <Button asChild variant="link">
                <Link href="/home">{t('backToApp')}</Link>
              </Button>
            ) : null}
            <Button asChild variant="link">
              <Link href={URGENT_HELP_PATH}>{t('urgentHelp')}</Link>
            </Button>
            <Button variant="ghost" onClick={() => signOut()} disabled={isPending}>
              {t('signOut')}
            </Button>
          </div>
        </div>
        <Suspense>
          <PortalNav />
        </Suspense>
      </Container>
    </header>
  );
}
