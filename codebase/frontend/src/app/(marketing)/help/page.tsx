import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { UrgentHelpView } from '@/features/urgent-help';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('urgentHelp.meta');
  return {
    title: t('title'),
    description: t('description'),
    openGraph: { title: t('title'), description: t('description') },
  };
}

export default function UrgentHelpPage() {
  return <UrgentHelpView />;
}
