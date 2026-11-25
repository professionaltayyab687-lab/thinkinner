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
import { toAuthErrorKey, type AuthErrorKey } from '@/features/auth/lib/auth-error';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

type LoginFormProps = {
  /** Already checked with `safeNextPath`. */
  next: string;
  /** Set when the user arrives from an expired or used email link. */
  linkError?: boolean;
};

export function LoginForm({ next, linkError = false }: LoginFormProps) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(linkError ? 'linkExpired' : null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setErrorKey(null);
    const { error } = await getSupabaseBrowserClient().auth.signInWithPassword(values);
    if (error) {
      setErrorKey(toAuthErrorKey(error));
      return;
    }
    router.replace(next);
    router.refresh();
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
        autoComplete="current-password"
        error={errors.password}
        {...register('password')}
      />
      <Link
        href="/forgot-password"
        className="self-start text-body-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {t('login.forgotPassword')}
      </Link>
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        {t('login.submit')}
      </Button>
      <p className="text-body-sm text-muted-foreground">
        {t('login.noAccount')}{' '}
        <Link
          href={{ pathname: '/register', query: { next } }}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('login.registerLink')}
        </Link>
      </p>
    </form>
  );
}
