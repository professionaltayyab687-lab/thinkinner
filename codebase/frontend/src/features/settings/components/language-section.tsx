'use client';

import { useTranslations } from 'next-intl';

import { PROFILE_LOCALES, type ProfileLocale } from '@/constants/profile';
import { ChoiceOption } from '@/features/onboarding';
import { SettingsAlert } from '@/features/settings/components/settings-alert';
import { SettingsSection } from '@/features/settings/components/settings-section';
import { useChangeLocale } from '@/hooks/use-change-locale';

/** Saves on change (profile and cookie) and switches the UI language straight away. */
export function LanguageSection({ value }: { value: ProfileLocale }) {
  const t = useTranslations('settings');
  const changeLocale = useChangeLocale();

  return (
    <SettingsSection title={t('language.title')} description={t('language.description')}>
      {changeLocale.isError ? <SettingsAlert variant="error" title={t('errors.save')} /> : null}
      <fieldset className="flex flex-col gap-3" disabled={changeLocale.isPending}>
        <legend className="sr-only">{t('language.title')}</legend>
        {PROFILE_LOCALES.map((locale) => (
          <ChoiceOption
            key={locale}
            id={`settings-locale-${locale}`}
            type="radio"
            name="settings-locale"
            value={locale}
            checked={value === locale}
            onChange={() => changeLocale.change(locale)}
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
    </SettingsSection>
  );
}
