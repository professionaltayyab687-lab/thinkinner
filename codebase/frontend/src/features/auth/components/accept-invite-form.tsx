'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/features/auth/components/auth-alert';
import { AuthField } from '@/features/auth/components/auth-field';
import { AuthFormSkeleton } from '@/features/auth/components/auth-form-skeleton';
import { toAuthErrorKey, type AuthErrorKey } from '@/features/auth/lib/auth-error';
import { parseInviteHash } from '@/features/auth/lib/invite-link';
import {
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

const PROFILE_SETUP_PATH = '/professional/profile';

type LinkState = 'checking' | 'ready' | 'invalid';

/** Starts the session from the invite link (or reuses the one `/auth/callback` made). */
async function startInviteSession(hash: string): Promise<LinkState> {
  const link = parseInviteHash(hash);
  if (link.kind === 'error') return 'invalid';
  const { auth } = getSupabaseBrowserClient();
  if (link.kind === 'tokens') {
    const { error } = await auth.setSession({
      access_token: link.accessToken,
      refresh_token: link.refreshToken,
    });
    return error ? 'invalid' : 'ready';
  }
  const { data } = await auth.getSession();
  return data.session ? 'ready' : 'invalid';
}

/** An invited professional chooses a password, then continues to the profile setup. */
export function AcceptInviteForm() {
  const t = useTranslations('auth');
  const router = useRouter();
  const [linkState, setLinkState] = useState<LinkState>('checking');
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const started = useRef(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  useEffect(() => {
    // Runs once: the tokens are removed from the address bar before they are used.
    if (started.current) return;
    started.current = true;
    const { hash, pathname, search } = window.location;
    if (hash) window.history.replaceState(null, '', `${pathname}${search}`);
    void startInviteSession(hash).then(setLinkState, () => setLinkState('invalid'));
  }, []);

  if (linkState === 'checking') return <AuthFormSkeleton />;
  if (linkState === 'invalid' || errorKey === 'linkExpired') {
    return (
      <AuthAlert variant="error" title={t('errors.linkExpired')}>
        {t('acceptInvite.askAgain')}
      </AuthAlert>
    );
  }

  async function onSubmit({ password }: ResetPasswordValues) {
    setErrorKey(null);
    const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
    if (error) {
      setErrorKey(toAuthErrorKey(error));
      return;
    }
    router.replace(PROFILE_SETUP_PATH);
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
        {t('acceptInvite.submit')}
      </Button>
    </form>
  );
}
