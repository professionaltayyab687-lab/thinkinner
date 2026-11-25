import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { safeNextPath } from '@/config/routes';
import { AuthCard, AuthFormSkeleton, RegisterForm } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.register');
  return { title: t('title') };
}

type RegisterSearchParams = PageProps<'/register'>['searchParams'];

/** Reads the query, so it renders inside Suspense (Cache Components). */
async function RegisterFormFromQuery({ searchParams }: { searchParams: RegisterSearchParams }) {
  const { next } = await searchParams;
  return <RegisterForm next={safeNextPath(next)} />;
}

export default async function RegisterPage({ searchParams }: PageProps<'/register'>) {
  const t = await getTranslations('auth.register');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <Suspense fallback={<AuthFormSkeleton />}>
        <RegisterFormFromQuery searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
