import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AcceptInviteForm, AuthCard } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.acceptInvite');
  return { title: t('title') };
}

/** Reached from the professional invite email. */
export default async function AcceptInvitePage() {
  const t = await getTranslations('auth.acceptInvite');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <AcceptInviteForm />
    </AuthCard>
  );
}
