import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRightIcon, ListChecksIcon, TimerIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { DemoBadge } from '@/components/shared/demo-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { UrgentHelpLink } from '@/components/shared/urgent-help-link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExerciseRunner } from '@/features/self-help/components/exercise-runner';
import { PractisedMark } from '@/features/self-help/components/practised-mark';
import type { Exercise } from '@/features/self-help/types';

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">{children}</Container>
    </div>
  );
}

/** `/tools`: published exercises with type, time estimate and how often the user practised. */
export async function ToolsListView({ exercises }: { exercises: Exercise[] }) {
  const t = await getTranslations('tools');
  return (
    <Page>
      <PageHeader title={t('title')} description={t('description')} />
      {exercises.length === 0 ? (
        <EmptyState
          icon={ListChecksIcon}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            <Button asChild variant="secondary">
              <Link href="/home">{t('backHome')}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {exercises.map((exercise) => (
            <li key={exercise.id} className="flex">
              <Card className="relative flex-1 gap-2 transition-shadow duration-150 ease-standard focus-within:ring-2 focus-within:ring-ring hover:shadow-dialog">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-caption font-semibold text-muted-foreground">
                    {t(`types.${exercise.type}`)}
                  </span>
                  {exercise.isDemo ? <DemoBadge /> : null}
                </div>
                <h2 className="flex items-center justify-between gap-2 text-h4 font-semibold text-heading">
                  <Link
                    href={`/tools/${exercise.slug}`}
                    className="outline-none after:absolute after:inset-0"
                  >
                    {exercise.title}
                  </Link>
                  <ArrowRightIcon className="size-5 text-primary" aria-hidden="true" />
                </h2>
                {exercise.summary ? (
                  <p className="text-body-sm text-muted-foreground">{exercise.summary}</p>
                ) : null}
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1 text-body-sm text-muted-foreground tabular-nums">
                    <TimerIcon className="size-4" aria-hidden="true" />
                    {t('minutes', { minutes: exercise.durationMinutes })}
                  </span>
                  <PractisedMark exerciseId={exercise.id} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <UrgentHelpLink />
    </Page>
  );
}

/** `/tools/[slug]`: the exercise runner. */
export function ExerciseView({ exercise }: { exercise: Exercise }) {
  return (
    <Page>
      <ExerciseRunner exercise={exercise} />
    </Page>
  );
}

export async function ToolsErrorView() {
  const t = await getTranslations('tools.errors');
  return (
    <Page>
      <div className="pt-6">
        <Alert variant="error">
          <AlertTitle>{t('loadTitle')}</AlertTitle>
          <AlertDescription>{t('loadDescription')}</AlertDescription>
        </Alert>
      </div>
    </Page>
  );
}
