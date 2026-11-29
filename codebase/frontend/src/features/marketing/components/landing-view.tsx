import Link from 'next/link';
import {
  BadgeCheckIcon,
  CheckIcon,
  FootprintsIcon,
  LifeBuoyIcon,
  LockIcon,
  NotebookPenIcon,
  UsersRoundIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LOGIN_PATH, PRIVACY_PATH, REGISTER_PATH, URGENT_HELP_PATH } from '@/config/routes';

const STEPS: ReadonlyArray<{ key: 'checkIn' | 'nextStep' | 'support'; icon: LucideIcon }> = [
  { key: 'checkIn', icon: NotebookPenIcon },
  { key: 'nextStep', icon: FootprintsIcon },
  { key: 'support', icon: UsersRoundIcon },
];

const IS_ITEMS = ['journey', 'learn', 'people'] as const;
const IS_NOT_ITEMS = ['diagnosis', 'crisis', 'replacement'] as const;
const PRIVACY_ITEMS = ['optIn', 'control', 'noSelling'] as const;

const SECTION = 'py-12 lg:py-16';
const SECTION_TITLE = 'text-h2 font-semibold lg:text-h2-desktop';

/** Public landing page: hero, how it works, what it is and isn't, privacy, professionals, final CTA. */
export async function LandingView() {
  const t = await getTranslations('landing');

  return (
    <>
      <section aria-labelledby="hero-title" className="py-16 lg:py-20">
        <Container className="flex flex-col items-start gap-6 lg:items-center lg:text-center">
          <p className="text-label font-semibold tracking-wide text-primary uppercase">
            {t('hero.overline')}
          </p>
          <h1 id="hero-title" className="text-display font-semibold lg:text-display-desktop">
            {t('hero.title')}
          </h1>
          <p className="max-w-reading text-body-lg text-muted-foreground lg:text-body-lg-desktop">
            {t('hero.description')}
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild>
              <Link href={REGISTER_PATH}>{t('hero.getStarted')}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href={LOGIN_PATH}>{t('hero.signIn')}</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section aria-labelledby="how-title" className={SECTION}>
        <Container className="flex flex-col gap-8">
          <h2 id="how-title" className={SECTION_TITLE}>
            {t('howItWorks.title')}
          </h2>
          <ol className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {STEPS.map(({ key, icon: Icon }, index) => (
              <li key={key}>
                <Card className="h-full">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-label font-semibold text-muted-foreground tabular-nums">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="text-h4 font-semibold">{t(`howItWorks.steps.${key}.title`)}</h3>
                  <p className="text-body text-muted-foreground">{t(`howItWorks.steps.${key}.body`)}</p>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="what-title" className={SECTION}>
        <Container className="flex flex-col gap-8">
          <h2 id="what-title" className={SECTION_TITLE}>
            {t('whatItIs.title')}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
            <Card>
              <h3 className="text-h4 font-semibold">{t('whatItIs.isTitle')}</h3>
              <ul className="flex flex-col gap-3">
                {IS_ITEMS.map((key) => (
                  <li key={key} className="flex gap-3 text-body">
                    <CheckIcon className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                    {t(`whatItIs.is.${key}`)}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-h4 font-semibold">{t('whatItIs.isNotTitle')}</h3>
              <ul className="flex flex-col gap-3">
                {IS_NOT_ITEMS.map((key) => (
                  <li key={key} className="flex gap-3 text-body">
                    <XIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    {t(`whatItIs.isNot.${key}`)}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 md:flex-row md:items-center md:justify-between md:p-5">
            <p className="flex gap-3 text-body">
              <LifeBuoyIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              {t('whatItIs.urgent')}
            </p>
            <Button asChild variant="link" className="self-start md:self-auto">
              <Link href={URGENT_HELP_PATH}>{t('whatItIs.urgentLink')}</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section aria-labelledby="privacy-title" className={SECTION}>
        <Container>
          <div className="flex flex-col gap-6 rounded-xl bg-secondary p-6 lg:p-10">
            <h2 id="privacy-title" className={SECTION_TITLE}>
              {t('privacy.title')}
            </h2>
            <ul className="flex max-w-reading flex-col gap-4">
              {PRIVACY_ITEMS.map((key) => (
                <li key={key} className="flex gap-3 text-body-lg text-secondary-foreground">
                  <LockIcon className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                  {t(`privacy.items.${key}`)}
                </li>
              ))}
            </ul>
            <Button asChild variant="link" className="self-start">
              <Link href={PRIVACY_PATH}>{t('privacy.link')}</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section aria-labelledby="professionals-title" className={SECTION}>
        <Container>
          <Card className="md:flex-row md:items-start md:gap-6">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brass-light text-brass">
              <BadgeCheckIcon className="size-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="professionals-title" className="text-h3 font-semibold lg:text-h3-desktop">
                  {t('professionals.title')}
                </h2>
                <span className="rounded-xs bg-muted px-2 py-0.5 text-caption font-semibold text-muted-foreground">
                  {t('professionals.badge')}
                </span>
              </div>
              <p className="max-w-reading text-body text-muted-foreground">{t('professionals.body')}</p>
            </div>
          </Card>
        </Container>
      </section>

      <section aria-labelledby="final-title" className="py-16 lg:py-20">
        <Container className="flex flex-col items-start gap-4 lg:items-center lg:text-center">
          <h2 id="final-title" className={SECTION_TITLE}>
            {t('finalCta.title')}
          </h2>
          <p className="max-w-reading text-body-lg text-muted-foreground lg:text-body-lg-desktop">
            {t('finalCta.body')}
          </p>
          <Button asChild className="w-full sm:w-auto">
            <Link href={REGISTER_PATH}>{t('finalCta.button')}</Link>
          </Button>
        </Container>
      </section>
    </>
  );
}
