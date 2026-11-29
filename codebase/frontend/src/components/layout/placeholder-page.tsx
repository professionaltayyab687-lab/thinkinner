import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export type PlaceholderKey = 'learn' | 'tools' | 'journey' | 'professionals' | 'bookings';

/** A consumer route whose feature comes later: title plus an honest empty state. */
export async function PlaceholderPage({ page, icon }: { page: PlaceholderKey; icon: LucideIcon }) {
  const t = await getTranslations(`shell.placeholders.${page}`);
  const tShell = await getTranslations('shell.placeholders');

  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">
        <PageHeader title={t('title')} description={t('description')} />
        <EmptyState
          icon={icon}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            <Button asChild variant="secondary">
              <Link href="/home">{tShell('backHome')}</Link>
            </Button>
          }
        />
      </Container>
    </div>
  );
}

export async function placeholderTitle(page: PlaceholderKey): Promise<string> {
  const t = await getTranslations(`shell.placeholders.${page}`);
  return t('title');
}
