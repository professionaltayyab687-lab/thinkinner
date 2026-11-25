'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/features/auth/components/auth-alert';
import { AuthField } from '@/features/auth/components/auth-field';
import { callbackUrl } from '@/features/auth/lib/callback-url';
import { toAuthErrorKey, type AuthErrorKey } from '@/features/auth/lib/auth-error';
import { PASSWORD_MIN_LENGTH, registerSchema, type RegisterValues } from '@/features/auth/schemas';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

type RegisterFormProps = {
  /** Already checked with `safeNextPath`. */
  next: string;
};

export function RegisterForm({ next }: RegisterFormProps) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    setErrorKey(null);
    const { data, error } = await getSupabaseBrowserClient().auth.signUp({
      ...values,
      options: { emailRedirectTo: callbackUrl(next) },
    });
    if (error) {
      setErrorKey(toAuthErrorKey(error));
      return;
    }
    // With email confirmation off (local stack) the session starts right away.
    if (data.session) {
      router.replace(next);
      router.refresh();
      return;
    }
    // Same message whether or not the email was already registered.
    setSentTo(values.email);
  }

  if (sentTo) {
    return (
      <AuthAlert variant="success" title={t('register.checkEmailTitle')}>
        <p>{t('register.checkEmailBody', { email: sentTo })}</p>
      </AuthAlert>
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
      <AuthField
        label={t('fields.password')}
        type="password"
        autoComplete="new-password"
        hint={t('fields.passwordHint', { min: PASSWORD_MIN_LENGTH })}
        error={errors.password}
        {...register('password')}
      />
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        {t('register.submit')}
      </Button>
      <p className="text-body-sm text-muted-foreground">
        {t('register.haveAccount')}{' '}
        <Link
          href={{ pathname: '/login', query: { next } }}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('register.loginLink')}
        </Link>
      </p>
    </form>
  );
}
