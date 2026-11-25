import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { safeNextPath } from '@/config/routes';
import { AuthCard, RegisterForm } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.register');
  return { title: t('title') };
}

export default async function RegisterPage({ searchParams }: PageProps<'/register'>) {
  const t = await getTranslations('auth.register');
  const { next } = await searchParams;

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <RegisterForm next={safeNextPath(next)} />
    </AuthCard>
  );
}
