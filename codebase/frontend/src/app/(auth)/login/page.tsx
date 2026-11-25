import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { safeNextPath } from '@/config/routes';
import { AuthCard, LoginForm } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.login');
  return { title: t('title') };
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const t = await getTranslations('auth.login');
  const { next, error } = await searchParams;

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <LoginForm next={safeNextPath(next)} linkError={error === 'link'} />
    </AuthCard>
  );
}
