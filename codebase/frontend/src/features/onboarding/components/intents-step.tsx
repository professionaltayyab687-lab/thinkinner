import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ONBOARDING_INTENTS, type OnboardingIntent } from '@/constants/profile';
import { ChoiceOption } from '@/features/onboarding/components/choice-option';

type IntentsStepProps = {
  value: OnboardingIntent[];
  onChange: (intents: OnboardingIntent[]) => void;
  onNext: () => void;
  onSkip: () => void;
};

export function IntentsStep({ value, onChange, onNext, onSkip }: IntentsStepProps) {
  const t = useTranslations('onboarding');

  function toggle(intent: OnboardingIntent, checked: boolean) {
    onChange(checked ? [...value, intent] : value.filter((item) => item !== intent));
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t('intents.legend')}</legend>
        {ONBOARDING_INTENTS.map((intent) => (
          <ChoiceOption
            key={intent}
            id={`intent-${intent}`}
            type="checkbox"
            checked={value.includes(intent)}
            onChange={(event) => toggle(intent, event.target.checked)}
            label={t(`intents.options.${intent}`)}
          />
        ))}
      </fieldset>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={onNext}>{t('next')}</Button>
        <Button variant="ghost" onClick={onSkip}>
          {t('skip')}
        </Button>
      </div>
    </div>
  );
}
