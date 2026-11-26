import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { PROFILE_LOCALES, type ProfileLocale } from '@/constants/profile';
import { ChoiceOption } from '@/features/onboarding/components/choice-option';

type LanguageStepProps = {
  value: ProfileLocale;
  onChange: (locale: ProfileLocale) => void;
  onNext: () => void;
};

export function LanguageStep({ value, onChange, onNext }: LanguageStepProps) {
  const t = useTranslations('onboarding');
  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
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
      {value === 'en' ? null : (
        <p className="text-body-sm text-muted-foreground">{t('language.comingSoon')}</p>
      )}
      <Button onClick={onNext} className="self-stretch sm:self-start">
        {t('next')}
      </Button>
    </div>
  );
}
