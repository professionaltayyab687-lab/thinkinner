'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { DEFAULT_SIGNED_IN_PATH } from '@/config/routes';
import { AuthAlert } from '@/features/auth/components/auth-alert';
import { AuthField } from '@/features/auth/components/auth-field';
import { toAuthErrorKey, type AuthErrorKey } from '@/features/auth/lib/auth-error';
import {
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

type ResetPasswordFormProps = {
  /** False when the user opened the page without a valid reset link (no session). */
  hasSession: boolean;
};

export function ResetPasswordForm({ hasSession }: ResetPasswordFormProps) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  if (!hasSession || errorKey === 'linkExpired') {
    return (
      <div className="flex flex-col gap-5">
        <AuthAlert variant="error" title={t('errors.linkExpired')} />
        <Link
          href="/forgot-password"
          className="self-start text-body-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('resetPassword.requestNewLink')}
        </Link>
      </div>
    );
  }

  async function onSubmit({ password }: ResetPasswordValues) {
    setErrorKey(null);
    const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
    if (error) {
      setErrorKey(toAuthErrorKey(error));
      return;
    }
    router.replace(DEFAULT_SIGNED_IN_PATH);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {errorKey ? <AuthAlert variant="error" title={t(`errors.${errorKey}`)} /> : null}
      <AuthField
        label={t('fields.newPassword')}
        type="password"
        autoComplete="new-password"
        hint={t('fields.passwordHint', { min: PASSWORD_MIN_LENGTH })}
        error={errors.password}
        {...register('password')}
      />
      <AuthField
        label={t('fields.confirmPassword')}
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        {...register('confirmPassword')}
      />
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        {t('resetPassword.submit')}
      </Button>
    </form>
  );
}
