import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { MyBookings } from '@/features/bookings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('bookings');
  return { title: t('title') };
}

export default async function BookingsRoute() {
  const t = await getTranslations('bookings');
  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">
        <PageHeader title={t('title')} description={t('description')} />
        <MyBookings />
      </Container>
    </div>
  );
}
