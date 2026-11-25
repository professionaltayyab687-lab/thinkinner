'use client';

import { useTransition } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { signOut } from '@/features/auth/actions';

export function SignOutButton() {
  const t = useTranslations('auth');
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      // Drop cached personal data before the session ends.
      queryClient.clear();
      await signOut();
    });
  }

  return (
    <Button variant="secondary" onClick={handleClick} loading={isPending} disabled={isPending}>
      {t('signOut')}
    </Button>
  );
}
