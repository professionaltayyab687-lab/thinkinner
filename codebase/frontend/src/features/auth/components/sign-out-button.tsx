'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/api/use-sign-out';

export function SignOutButton() {
  const t = useTranslations('auth');
  const { signOut, isPending } = useSignOut();

  return (
    <Button variant="secondary" onClick={signOut} loading={isPending} disabled={isPending}>
      {t('signOut')}
    </Button>
  );
}
