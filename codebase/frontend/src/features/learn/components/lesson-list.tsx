import Link from 'next/link';
import { ClockIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { DemoBadge } from '@/components/shared/demo-badge';
import { Card } from '@/components/ui/card';
import { LessonCompletionMark } from '@/features/learn/components/lesson-completion-mark';
import type { LessonSummary } from '@/features/learn/types';

/** Lessons with reading time, DEMO badge and the caller's completion state. */
export async function LessonList({ lessons, showTopic = false }: { lessons: LessonSummary[]; showTopic?: boolean }) {
  const t = await getTranslations('learn.lesson');
  return (
    <ul className="flex flex-col gap-3">
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <Card className="relative gap-2 transition-shadow duration-150 ease-standard hover:shadow-dialog focus-within:ring-2 focus-within:ring-ring">
            <div className="flex flex-wrap items-center gap-2">
              {showTopic ? (
                <span className="text-caption font-semibold text-muted-foreground">{lesson.topic.name}</span>
              ) : null}
              {lesson.isDemo ? <DemoBadge /> : null}
            </div>
            <h3 className="text-h4 font-semibold text-heading">
              <Link href={`/learn/lesson/${lesson.slug}`} className="outline-none after:absolute after:inset-0">
                {lesson.title}
              </Link>
            </h3>
            {lesson.summary ? <p className="text-body text-muted-foreground">{lesson.summary}</p> : null}
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1 text-body-sm text-muted-foreground tabular-nums">
                <ClockIcon className="size-4" aria-hidden="true" />
                {t('readingTime', { minutes: lesson.readingMinutes })}
              </span>
              <LessonCompletionMark lessonId={lesson.id} />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
