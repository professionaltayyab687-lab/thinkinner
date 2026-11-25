import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AuthCard, AuthFormSkeleton, ResetPasswordForm } from '@/features/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.resetPassword');
  return { title: t('title') };
}

/** Reads the session cookies, so it renders inside Suspense (Cache Components). */
async function ResetPasswordFormForSession() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  return <ResetPasswordForm hasSession={Boolean(data?.claims.sub)} />;
}

/** Reached from the reset email through `/auth/callback`, which starts a recovery session. */
export default async function ResetPasswordPage() {
  const t = await getTranslations('auth.resetPassword');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <Suspense fallback={<AuthFormSkeleton />}>
        <ResetPasswordFormForSession />
      </Suspense>
    </AuthCard>
  );
}
