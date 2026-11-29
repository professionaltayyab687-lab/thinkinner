'use client';

import { ArrowLeftIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DEFAULT_SIGNED_IN_PATH } from '@/config/routes';
import type { OnboardingIntent, ProfileLocale } from '@/constants/profile';
import type { CurrentUser } from '@/features/auth';
import { useFinishOnboarding } from '@/features/onboarding/api/onboarding';
import { AboutStep } from '@/features/onboarding/components/about-step';
import { IntentsStep } from '@/features/onboarding/components/intents-step';
import { LanguageStep } from '@/features/onboarding/components/language-step';
import { OnboardingProgress } from '@/features/onboarding/components/onboarding-progress';
import { PrivacyStep } from '@/features/onboarding/components/privacy-step';
import { consentDecisions, stepsFor, visibleConsents } from '@/features/onboarding/lib/onboarding';
import type {
  ConsentVersion,
  OnboardingMode,
  PrivacyValues,
} from '@/features/onboarding/types';
import { useChangeLocale } from '@/hooks/use-change-locale';
import { isApiError } from '@/lib/api';

type OnboardingFlowProps = {
  mode: OnboardingMode;
  user: CurrentUser;
  versions: ConsentVersion[];
};

export function OnboardingFlow({ mode, user, versions }: OnboardingFlowProps) {
  const t = useTranslations('onboarding');
  const router = useRouter();
  const finish = useFinishOnboarding();
  const changeLocale = useChangeLocale();
  const steps = stepsFor(mode);

  const [stepIndex, setStepIndex] = useState(0);
  const [locale, setLocale] = useState<ProfileLocale>(user.preferredLocale);
  const [intents, setIntents] = useState<OnboardingIntent[]>(user.onboardingIntents);

  // Move focus to the new step's heading so screen readers announce it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  const step = steps[stepIndex] ?? 'about';
  const consents = visibleConsents(versions, mode, user.needsConsent);
  const next = () => setStepIndex((index) => Math.min(index + 1, steps.length - 1));
  const back = () => setStepIndex((index) => Math.max(index - 1, 0));

  function submit(values: PrivacyValues) {
    finish.mutate(
      {
        consents: consentDecisions(consents, values),
        answers: mode === 'full' ? { intents, preferredLocale: locale } : undefined,
      },
      { onSuccess: () => router.replace(DEFAULT_SIGNED_IN_PATH) },
    );
  }

  const reconsent = mode === 'reconsent';
  const title = step === 'privacy' && reconsent ? t('privacy.reconsentTitle') : t(`${step}.title`);
  const description =
    step === 'about'
      ? t('about.intro')
      : step === 'privacy' && reconsent
        ? t('privacy.reconsentDescription')
        : t(`${step}.description`);
  const errorCode = isApiError(finish.error) ? finish.error.code : null;
  const consentChanged = errorCode === 'UNPROCESSABLE' || errorCode === 'CONSENT_REQUIRED';

  return (
    <div className="flex flex-col gap-8">
      {steps.length > 1 ? (
        <div className="flex items-center gap-3">
          {stepIndex > 0 ? (
            <Button variant="ghost" size="icon" onClick={back} aria-label={t('back')}>
              <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
            </Button>
          ) : null}
          <OnboardingProgress current={stepIndex + 1} total={steps.length} />
        </div>
      ) : null}

      <header className="flex flex-col gap-2">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-h1 font-semibold outline-none lg:text-h1-desktop"
        >
          {title}
        </h1>
        <p className="text-body-lg text-muted-foreground lg:text-body-lg-desktop">{description}</p>
      </header>

      {step === 'about' ? <AboutStep onNext={next} /> : null}
      {step === 'language' ? (
        <LanguageStep
          value={locale}
          onChange={(value) => {
            setLocale(value);
            changeLocale.change(value);
          }}
          onNext={next}
          pending={changeLocale.isPending}
          error={changeLocale.isError}
        />
      ) : null}
      {step === 'intents' ? (
        <IntentsStep
          value={intents}
          onChange={setIntents}
          onNext={next}
          onSkip={() => {
            setIntents([]);
            next();
          }}
        />
      ) : null}
      {step === 'privacy' ? (
        <>
          {finish.isError ? (
            <Alert variant="error" role="alert">
              <AlertDescription>
                {consentChanged ? t('errors.consentChanged') : t('errors.save')}
              </AlertDescription>
            </Alert>
          ) : null}
          <PrivacyStep
            consents={consents}
            defaultValues={{
              terms: false,
              privacy: false,
              private_entries_storage: user.savePrivateEntries,
            }}
            submitLabel={reconsent ? t('save') : t('finish')}
            pending={finish.isPending || finish.isSuccess}
            onSubmit={submit}
          />
        </>
      ) : null}
    </div>
  );
}
