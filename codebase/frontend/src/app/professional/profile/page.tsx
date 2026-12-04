import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/layout/page-header';
import { ProfileSetup } from '@/features/portal';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('portal.profile');
  return { title: t('pageTitle') };
}

export default async function ProfessionalProfilePage() {
  const t = await getTranslations('portal.profile');
  return (
    <>
      <PageHeader title={t('pageTitle')} description={t('pageDescription')} />
      <ProfileSetup />
    </>
  );
}
