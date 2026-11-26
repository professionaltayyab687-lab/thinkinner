'use client';

import { useTranslations } from 'next-intl';

import { PROFILE_LOCALES, type ProfileLocale } from '@/constants/profile';
import { ChoiceOption } from '@/features/onboarding';
import { useUpdateProfile } from '@/features/settings/api/settings';
import { SettingsAlert } from '@/features/settings/components/settings-alert';
import { SettingsSection } from '@/features/settings/components/settings-section';

/** Saves on change (optimistic). The UI stays English until the other messages exist. */
export function LanguageSection({ value }: { value: ProfileLocale }) {
  const t = useTranslations('settings');
  const updateProfile = useUpdateProfile();

  return (
    <SettingsSection title={t('language.title')} description={t('language.description')}>
      {updateProfile.isError ? <SettingsAlert variant="error" title={t('errors.save')} /> : null}
      <fieldset className="flex flex-col gap-3" disabled={updateProfile.isPending}>
        <legend className="sr-only">{t('language.title')}</legend>
        {PROFILE_LOCALES.map((locale) => (
          <ChoiceOption
            key={locale}
            id={`settings-locale-${locale}`}
            type="radio"
            name="settings-locale"
            value={locale}
            checked={value === locale}
            onChange={() => updateProfile.mutate({ preferredLocale: locale })}
            label={
              // Each language name is shown in its own script.
              locale === 'ur' ? (
                <span lang="ur" dir="rtl">
                  {t(`language.options.${locale}`)}
                </span>
              ) : (
                t(`language.options.${locale}`)
              )
            }
          />
        ))}
      </fieldset>
      {value === 'en' ? null : (
        <p className="text-body-sm text-muted-foreground">{t('language.comingSoon')}</p>
      )}
    </SettingsSection>
  );
}
