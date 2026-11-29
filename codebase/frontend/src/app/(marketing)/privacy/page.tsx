import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { LegalDocument } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.meta');
  return {
    title: t('privacyTitle'),
    description: t('privacyDescription'),
    openGraph: { title: t('privacyTitle'), description: t('privacyDescription') },
  };
}

export default function PrivacyPage() {
  return <LegalDocument slug="privacy" />;
}
