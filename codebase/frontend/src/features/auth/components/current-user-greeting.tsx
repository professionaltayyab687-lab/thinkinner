'use client';

import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';
import { AuthAlert } from '@/features/auth/components/auth-alert';
import { useCurrentUser } from '@/features/auth/api/current-user';

/** Placeholder until the home screen (M3): shows that the signed-in API call works. */
export function CurrentUserGreeting() {
  const t = useTranslations('auth.greeting');
  const { data, isPending, isError } = useCurrentUser();

  if (isPending) return <Skeleton className="h-8 w-64" />;
  if (isError) return <AuthAlert variant="error" title={t('loadError')} />;

  return (
    <p className="text-h3 font-semibold text-heading">
      {data.displayName ? t('named', { name: data.displayName }) : t('anonymous')}
    </p>
  );
}
