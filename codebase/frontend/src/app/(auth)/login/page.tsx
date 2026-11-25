import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { safeNextPath } from '@/config/routes';
import { AuthCard, AuthFormSkeleton, LoginForm } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.login');
  return { title: t('title') };
}

type LoginSearchParams = PageProps<'/login'>['searchParams'];

/** Reads the query, so it renders inside Suspense (Cache Components). */
async function LoginFormFromQuery({ searchParams }: { searchParams: LoginSearchParams }) {
  const { next, error } = await searchParams;
  return <LoginForm next={safeNextPath(next)} linkError={error === 'link'} />;
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const t = await getTranslations('auth.login');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginFormFromQuery searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
