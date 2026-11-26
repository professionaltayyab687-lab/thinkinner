'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/features/auth';
import { AccountSection } from '@/features/settings/components/account-section';
import { LanguageSection } from '@/features/settings/components/language-section';
import { PrivacySection } from '@/features/settings/components/privacy-section';
import { ProfileSection } from '@/features/settings/components/profile-section';
import { SettingsAlert } from '@/features/settings/components/settings-alert';

function SettingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** The four settings sections, fed by the cached profile (`GET /users/me`). */
export function SettingsPage() {
  const t = useTranslations('settings');
  const user = useCurrentUser();

  if (user.isPending) return <SettingsSkeleton />;
  if (user.isError) {
    return (
      <SettingsAlert variant="error" title={t('errors.load')}>
        <Button variant="link" className="h-auto p-0" onClick={() => void user.refetch()}>
          {t('retry')}
        </Button>
      </SettingsAlert>
    );
  }

  const me = user.data;
  return (
    <div className="flex flex-col gap-6">
      <ProfileSection displayName={me.displayName} />
      <LanguageSection value={me.preferredLocale} />
      <PrivacySection savePrivateEntries={me.savePrivateEntries} />
      <AccountSection deletionRequestedAt={me.deletionRequestedAt} />
    </div>
  );
}
