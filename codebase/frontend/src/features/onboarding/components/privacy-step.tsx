import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { ChoiceOption } from '@/features/onboarding/components/choice-option';
import { privacyFormSchema } from '@/features/onboarding/schemas';
import type { ConsentVersion, PrivacyValues } from '@/features/onboarding/types';

type PrivacyStepProps = {
  consents: ConsentVersion[];
  defaultValues: PrivacyValues;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: PrivacyValues) => void;
};

export function PrivacyStep({
  consents,
  defaultValues,
  submitLabel,
  pending,
  onSubmit,
}: PrivacyStepProps) {
  const t = useTranslations('onboarding.privacy');
  const required = consents.filter((consent) => consent.required);
  const optional = consents.filter((consent) => !consent.required);
  const schema = privacyFormSchema(required.map((consent) => consent.key));
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PrivacyValues>({ resolver: zodResolver(schema), defaultValues });

  function renderGroup(legend: string, group: ConsentVersion[]) {
    if (group.length === 0) return null;
    return (
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-label font-semibold text-muted-foreground">{legend}</legend>
        {group.map((consent) => {
          const error = errors[consent.key]?.message;
          return (
            <ChoiceOption
              key={consent.key}
              id={`consent-${consent.key}`}
              type="checkbox"
              {...register(consent.key)}
              label={t(`items.${consent.key}.label`)}
              description={t(`items.${consent.key}.why`)}
              error={error ? t(`errors.${error}`) : undefined}
              extra={
                <Link
                  href={consent.documentPath}
                  className="self-start text-body-sm text-primary underline underline-offset-4"
                >
                  {t('read')}
                </Link>
              }
            />
          );
        })}
      </fieldset>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
      {renderGroup(t('requiredLegend'), required)}
      {renderGroup(t('optionalLegend'), optional)}
      <Button type="submit" loading={pending} className="self-stretch sm:self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
