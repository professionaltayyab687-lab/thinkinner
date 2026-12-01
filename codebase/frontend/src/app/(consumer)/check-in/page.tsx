import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { CheckinFlow } from '@/features/checkins';

// Generic title: tab titles must not reveal how someone is feeling.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('checkins.meta');
  return { title: t('title') };
}

export default function CheckinRoute() {
  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container>
        <CheckinFlow />
      </Container>
    </div>
  );
}
