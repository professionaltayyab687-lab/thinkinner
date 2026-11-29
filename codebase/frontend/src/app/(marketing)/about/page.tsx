import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AboutView } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.meta');
  return {
    title: t('aboutTitle'),
    description: t('aboutDescription'),
    openGraph: { title: t('aboutTitle'), description: t('aboutDescription') },
  };
}

export default function AboutPage() {
  return <AboutView />;
}
