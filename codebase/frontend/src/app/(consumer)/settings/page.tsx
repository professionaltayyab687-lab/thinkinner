import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { SettingsPage } from '@/features/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('settings');
  return { title: t('meta.title') };
}

export default async function SettingsRoute() {
  const t = await getTranslations('settings');
  return (
    <main className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex max-w-reading flex-col gap-6">
        <PageHeader title={t('title')} description={t('description')} />
        <SettingsPage />
      </Container>
    </main>
  );
}
