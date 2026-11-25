'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/features/auth/components/auth-alert';
import { AuthField } from '@/features/auth/components/auth-field';
import { callbackUrl } from '@/features/auth/lib/callback-url';
import { toAuthErrorKey, type AuthErrorKey } from '@/features/auth/lib/auth-error';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/features/auth/schemas';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

export function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit({ email }: ForgotPasswordValues) {
    setErrorKey(null);
    const { error } = await getSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl('/reset-password'),
    });
    // Only connection and rate-limit problems are shown; anything else gets the same
    // "if an account exists" message, so the page never reveals whether an email is registered.
    if (error) {
      const key = toAuthErrorKey(error);
      if (key === 'network' || key === 'tooManyAttempts') {
        setErrorKey(key);
        return;
      }
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-5">
        <AuthAlert variant="success" title={t('forgotPassword.sentTitle')}>
          <p>{t('forgotPassword.sentBody')}</p>
        </AuthAlert>
        <Link
          href="/login"
          className="self-start text-body-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('forgotPassword.backToLogin')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {errorKey ? <AuthAlert variant="error" title={t(`errors.${errorKey}`)} /> : null}
      <AuthField
        label={t('fields.email')}
        type="email"
        autoComplete="email"
        error={errors.email}
        {...register('email')}
      />
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        {t('forgotPassword.submit')}
      </Button>
      <Link
        href="/login"
        className="self-start text-body-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {t('forgotPassword.backToLogin')}
      </Link>
    </form>
  );
}
