import Link from 'next/link';
import { ArrowRightIcon, MessageCircleHeartIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { UrgentHelpLink } from '@/components/shared/urgent-help-link';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader } from '@/components/ui/card';
import type { CurrentUser } from '@/features/auth';
import { fetchNextActionInputs } from '@/features/home/api/next-action-inputs';
import { nextAction } from '@/features/home/lib/next-action';

/** Home: greeting, one suggested next step, a small check-in entry and the urgent help link. */
export async function HomeView({ user }: { user: Pick<CurrentUser, 'displayName' | 'onboardingIntents'> }) {
  const t = await getTranslations('home');
  const inputs = await fetchNextActionInputs();
  const action = nextAction({ intents: user.onboardingIntents, ...inputs });
  const values = { title: action.title ?? '' };

  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">
        <PageHeader
          title={
            user.displayName ? t('greeting.named', { name: user.displayName }) : t('greeting.anonymous')
          }
          description={t('greeting.description')}
        />

        <section aria-labelledby="next-action-title">
          <Card className="gap-6">
            <CardHeader className="gap-2">
              <p className="text-label font-semibold text-muted-foreground">{t('nextAction.label')}</p>
              <h2 id="next-action-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
                {t(`nextAction.${action.key}.title`, values)}
              </h2>
              <p className="max-w-reading text-body text-muted-foreground">
                {t(`nextAction.${action.key}.description`, values)}
              </p>
            </CardHeader>
            <div>
              <Button asChild>
                <Link href={action.href}>
                  {t(`nextAction.${action.key}.cta`, values)}
                  <ArrowRightIcon aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>

        <section aria-labelledby="check-in-title">
          <Card className="flex-row items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <MessageCircleHeartIcon className="size-5" aria-hidden="true" />
            </span>
            <CardHeader className="gap-3">
              <h2 id="check-in-title" className="text-h4 font-semibold text-heading">
                {t('checkIn.title')}
              </h2>
              <CardDescription>{t('checkIn.description')}</CardDescription>
              <div>
                <Button asChild variant="secondary">
                  <Link href="/check-in">{t('checkIn.cta')}</Link>
                </Button>
              </div>
            </CardHeader>
          </Card>
        </section>

        <UrgentHelpLink />
      </Container>
    </div>
  );
}
