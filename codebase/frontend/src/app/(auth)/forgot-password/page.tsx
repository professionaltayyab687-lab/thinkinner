import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AuthCard, ForgotPasswordForm } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.forgotPassword');
  return { title: t('title') };
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations('auth.forgotPassword');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <ForgotPasswordForm />
    </AuthCard>
  );
}
