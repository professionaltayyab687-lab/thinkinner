import Link from 'next/link';
import { ArrowRightIcon, TimerIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { DemoBadge } from '@/components/shared/demo-badge';
import { Card } from '@/components/ui/card';
import type { LinkedExercise } from '@/features/learn/types';

/** Published exercises linked to a lesson, each opening in Tools. */
export async function LinkedExercises({ exercises }: { exercises: LinkedExercise[] }) {
  if (exercises.length === 0) return null;
  const t = await getTranslations('learn.lesson');
  return (
    <section aria-labelledby="linked-exercises" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="linked-exercises" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
          {t('exercisesHeading')}
        </h2>
        <p className="text-body text-muted-foreground">{t('exercisesDescription')}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <Card className="relative gap-2 transition-shadow duration-150 ease-standard focus-within:ring-2 focus-within:ring-ring hover:shadow-dialog">
              {exercise.isDemo ? <DemoBadge className="self-start" /> : null}
              <h3 className="flex items-center justify-between gap-2 text-h4 font-semibold text-heading">
                <Link
                  href={`/tools/${exercise.slug}`}
                  className="outline-none after:absolute after:inset-0"
                >
                  {exercise.title}
                </Link>
                <ArrowRightIcon className="size-5 text-primary" aria-hidden="true" />
              </h3>
              {exercise.summary ? (
                <p className="text-body-sm text-muted-foreground">{exercise.summary}</p>
              ) : null}
              <span className="inline-flex items-center gap-1 text-body-sm text-muted-foreground tabular-nums">
                <TimerIcon className="size-4" aria-hidden="true" />
                {t('minutes', { minutes: exercise.durationMinutes })}
              </span>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
