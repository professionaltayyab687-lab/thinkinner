import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { CheckinHistory } from '@/features/checkins';
import { JourneyOverview } from '@/features/journey';
import { PrivateEntryList } from '@/features/self-help';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('journey.meta');
  return { title: t('title') };
}

/** My Journey: summary, suggestions and activity, then check-ins and saved entries to review or delete. */
export default async function JourneyRoute() {
  const t = await getTranslations('journey');

  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-8">
        <PageHeader title={t('title')} description={t('description')} />
        <JourneyOverview />
        <CheckinHistory />
        <PrivateEntryList />
      </Container>
    </div>
  );
}
