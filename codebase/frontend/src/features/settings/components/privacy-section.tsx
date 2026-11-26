'use client';

import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PRIVACY_PATH } from '@/config/routes';
import { ChoiceOption } from '@/features/onboarding';
import { useConsentOverview, useSetPrivateEntries } from '@/features/settings/api/settings';
import { SettingsAlert } from '@/features/settings/components/settings-alert';
import { SettingsSection } from '@/features/settings/components/settings-section';

export function PrivacySection({ savePrivateEntries }: { savePrivateEntries: boolean }) {
  const t = useTranslations('settings');
  const format = useFormatter();
  const consents = useConsentOverview();
  const setPrivateEntries = useSetPrivateEntries();
  const privateEntries = consents.data?.current.find((s) => s.key === 'private_entries_storage');

  return (
    <SettingsSection title={t('privacy.title')} description={t('privacy.description')}>
      {setPrivateEntries.isError ? (
        <SettingsAlert variant="error" title={t('errors.save')} />
      ) : null}
      <ChoiceOption
        id="settings-private-entries"
        type="checkbox"
        checked={savePrivateEntries}
        // The consent needs the latest version, which comes from the overview.
        disabled={!privateEntries || setPrivateEntries.isPending}
        onChange={(event) => {
          if (!privateEntries) return;
          setPrivateEntries.mutate({
            version: privateEntries.latestVersion,
            granted: event.target.checked,
          });
        }}
        label={t('privacy.privateEntries.label')}
        description={
          savePrivateEntries ? t('privacy.privateEntries.onHint') : t('privacy.privateEntries.offHint')
        }
      />
      <p className="text-body-sm text-muted-foreground">{t('privacy.deleteNote')}</p>

      <div className="flex flex-col gap-3">
        <h3 className="text-body font-semibold text-heading">{t('privacy.history.title')}</h3>
        {consents.isPending ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </div>
        ) : consents.isError ? (
          <SettingsAlert variant="error" title={t('errors.load')}>
            <Button variant="link" className="h-auto p-0" onClick={() => void consents.refetch()}>
              {t('retry')}
            </Button>
          </SettingsAlert>
        ) : consents.data.history.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t('privacy.history.empty')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-sm border border-border">
            {consents.data.history.map((item) => (
              <li key={item.id} className="flex flex-col gap-1 p-3 sm:flex-row sm:justify-between">
                <span className="text-body-sm text-heading">
                  {t('privacy.history.item', {
                    document: t(`privacy.documents.${item.key}`),
                    version: item.version,
                  })}
                </span>
                <span className="text-body-sm text-muted-foreground">
                  {t(item.granted ? 'privacy.history.granted' : 'privacy.history.withdrawn', {
                    date: format.dateTime(new Date(item.createdAt), { dateStyle: 'medium' }),
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link
        href={PRIVACY_PATH}
        className="self-start text-body-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {t('privacy.readNotice')}
      </Link>
    </SettingsSection>
  );
}
