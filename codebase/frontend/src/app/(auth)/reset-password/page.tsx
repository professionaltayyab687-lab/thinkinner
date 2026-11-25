import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AuthCard, ResetPasswordForm } from '@/features/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.resetPassword');
  return { title: t('title') };
}

/** Reached from the reset email through `/auth/callback`, which starts a recovery session. */
export default async function ResetPasswordPage() {
  const t = await getTranslations('auth.resetPassword');
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <ResetPasswordForm hasSession={Boolean(data?.claims.sub)} />
    </AuthCard>
  );
}
