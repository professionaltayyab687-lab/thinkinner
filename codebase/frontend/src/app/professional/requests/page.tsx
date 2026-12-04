import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/layout/page-header';
import { IncomingRequests } from '@/features/portal';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('portal.requests');
  return { title: t('pageTitle') };
}

export default async function ProfessionalRequestsPage() {
  const t = await getTranslations('portal.requests');
  return (
    <>
      <PageHeader title={t('pageTitle')} description={t('pageDescription')} />
      <IncomingRequests />
    </>
  );
}
