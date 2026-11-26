import { CircleCheckIcon, CircleMinusIcon, LifeBuoyIcon } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { URGENT_HELP_PATH } from '@/config/routes';

const IS_KEYS = ['learn', 'practise', 'checkIn', 'professionals'] as const;
const IS_NOT_KEYS = ['diagnosis', 'emergency', 'replacement'] as const;

export function AboutStep({ onNext }: { onNext: () => void }) {
  const t = useTranslations('onboarding');
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-h4 font-semibold">{t('about.isTitle')}</h2>
        <ul className="flex flex-col gap-3">
          {IS_KEYS.map((key) => (
            <li key={key} className="flex items-start gap-3">
              <CircleCheckIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>{t(`about.is.${key}`)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-h4 font-semibold">{t('about.isNotTitle')}</h2>
        <ul className="flex flex-col gap-3">
          {IS_NOT_KEYS.map((key) => (
            <li key={key} className="flex items-start gap-3">
              <CircleMinusIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              />
              <span>{t(`about.isNot.${key}`)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2 rounded-md bg-secondary p-4 md:p-5">
        <h2 className="flex items-center gap-2 text-h4 font-semibold">
          <LifeBuoyIcon aria-hidden="true" className="size-5 shrink-0" />
          {t('about.urgentTitle')}
        </h2>
        <p className="text-body-sm text-secondary-foreground">{t('about.urgentText')}</p>
        <Button asChild variant="link" className="self-start">
          <Link href={URGENT_HELP_PATH}>{t('about.urgentLink')}</Link>
        </Button>
      </section>
      <Button onClick={onNext} className="self-stretch sm:self-start">
        {t('next')}
      </Button>
    </div>
  );
}
