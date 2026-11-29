import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { PROFILE_LOCALES, type ProfileLocale } from '@/constants/profile';
import { ChoiceOption } from '@/features/onboarding/components/choice-option';

type LanguageStepProps = {
  value: ProfileLocale;
  onChange: (locale: ProfileLocale) => void;
  onNext: () => void;
  pending: boolean;
  error: boolean;
};

/** Choosing a language switches the UI straight away (the parent saves it). */
export function LanguageStep({ value, onChange, onNext, pending, error }: LanguageStepProps) {
  const t = useTranslations('onboarding');
  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3" disabled={pending}>
        <legend className="sr-only">{t('language.legend')}</legend>
        {PROFILE_LOCALES.map((locale) => (
          <ChoiceOption
            key={locale}
            id={`locale-${locale}`}
            type="radio"
            name="locale"
            value={locale}
            checked={value === locale}
            onChange={() => onChange(locale)}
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
      {error ? (
        <p role="alert" className="text-body-sm text-error">
          {t('errors.save')}
        </p>
      ) : null}
      <Button onClick={onNext} disabled={pending} className="self-stretch sm:self-start">
        {t('next')}
      </Button>
    </div>
  );
}
