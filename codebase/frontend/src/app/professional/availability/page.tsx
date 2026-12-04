import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/layout/page-header';
import { Availability } from '@/features/portal';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('portal.availability');
  return { title: t('pageTitle') };
}

export default async function ProfessionalAvailabilityPage() {
  const t = await getTranslations('portal.availability');
  return (
    <>
      <PageHeader title={t('pageTitle')} description={t('pageDescription')} />
      <Availability />
    </>
  );
}
