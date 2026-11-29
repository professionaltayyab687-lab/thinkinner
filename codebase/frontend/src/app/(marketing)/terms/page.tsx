import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { LegalDocument } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.meta');
  return {
    title: t('termsTitle'),
    description: t('termsDescription'),
    openGraph: { title: t('termsTitle'), description: t('termsDescription') },
  };
}

export default function TermsPage() {
  return <LegalDocument slug="terms" />;
}
