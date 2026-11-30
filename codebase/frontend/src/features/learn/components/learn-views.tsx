import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, BookOpenIcon, ClockIcon, SearchXIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { DemoBadge } from '@/components/shared/demo-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CompleteLessonButton } from '@/features/learn/components/complete-lesson-button';
import { LessonBody } from '@/features/learn/components/lesson-body';
import { LessonList } from '@/features/learn/components/lesson-list';
import { LessonSearch } from '@/features/learn/components/lesson-search';
import { LinkedExercises } from '@/features/learn/components/linked-exercises';
import { TopicGrid } from '@/features/learn/components/topic-grid';
import type { Lesson, LessonSummary, Topic } from '@/features/learn/types';

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">{children}</Container>
    </div>
  );
}

/** `/learn`: search plus either the topic grid or the search results. */
export async function LearnHomeView({
  topics,
  q,
  results,
}: {
  topics: Topic[];
  q: string | undefined;
  results: LessonSummary[] | null;
}) {
  const t = await getTranslations('learn');
  return (
    <Page>
      <PageHeader title={t('title')} description={t('description')} />
      <LessonSearch q={q} />
      {results ? (
        <section aria-labelledby="search-results" className="flex flex-col gap-4">
          <h2 id="search-results" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
            {t('search.resultsHeading', { q: q ?? '' })}
          </h2>
          {results.length > 0 ? (
            <LessonList lessons={results} showTopic />
          ) : (
            <EmptyState
              icon={SearchXIcon}
              title={t('search.emptyTitle')}
              description={t('search.emptyDescription')}
            />
          )}
        </section>
      ) : (
        <section aria-labelledby="topics" className="flex flex-col gap-4">
          <h2 id="topics" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
            {t('topics.heading')}
          </h2>
          {topics.length > 0 ? (
            <TopicGrid topics={topics} />
          ) : (
            <EmptyState
              icon={BookOpenIcon}
              title={t('topics.emptyTitle')}
              description={t('topics.emptyDescription')}
            />
          )}
        </section>
      )}
    </Page>
  );
}

/** `/learn/[topic]`: the topic's published lessons. */
export async function TopicView({ topic, lessons }: { topic: Topic; lessons: LessonSummary[] }) {
  const t = await getTranslations('learn.topic');
  return (
    <Page>
      <div className="pt-6">
        <Button asChild variant="link">
          <Link href="/learn">
            <ArrowLeftIcon aria-hidden="true" />
            {t('back')}
          </Link>
        </Button>
      </div>
      <PageHeader
        className="pt-0 lg:pt-0"
        title={topic.name}
        description={topic.description || undefined}
      />
      <section aria-labelledby="topic-lessons" className="flex flex-col gap-4">
        <h2 id="topic-lessons" className="sr-only">
          {t('lessonsHeading')}
        </h2>
        {lessons.length > 0 ? (
          <LessonList lessons={lessons} />
        ) : (
          <EmptyState
            icon={BookOpenIcon}
            title={t('emptyTitle')}
            description={t('emptyDescription')}
            action={
              <Button asChild variant="secondary">
                <Link href="/learn">{t('browseTopics')}</Link>
              </Button>
            }
          />
        )}
      </section>
    </Page>
  );
}

/** `/learn/lesson/[slug]`: the lesson at reading width, completion and linked exercises. */
export async function LessonView({ lesson }: { lesson: Lesson }) {
  const t = await getTranslations('learn');
  return (
    <Page>
      <article className="mx-auto flex w-full max-w-reading flex-col gap-6 pt-6">
        <div>
          <Button asChild variant="link">
            <Link href={`/learn/${lesson.topic.slug}`}>
              <ArrowLeftIcon aria-hidden="true" />
              {t('lesson.backToTopic', { topic: lesson.topic.name })}
            </Link>
          </Button>
        </div>
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-label font-semibold text-muted-foreground">
              {lesson.topic.name}
            </span>
            {lesson.isDemo ? <DemoBadge /> : null}
          </div>
          <h1 className="text-h1 font-semibold text-heading lg:text-h1-desktop">{lesson.title}</h1>
          {lesson.summary ? (
            <p className="text-body-lg text-muted-foreground lg:text-body-lg-desktop">
              {lesson.summary}
            </p>
          ) : null}
          <span className="inline-flex items-center gap-1 text-body-sm text-muted-foreground tabular-nums">
            <ClockIcon className="size-4" aria-hidden="true" />
            {t('lesson.readingTime', { minutes: lesson.readingMinutes })}
          </span>
        </header>
        {lesson.isDemo ? (
          <Alert variant="info">
            <AlertDescription>{t('demoNote')}</AlertDescription>
          </Alert>
        ) : null}
        <LessonBody markdown={lesson.bodyMd} />
        <div className="border-t border-divider pt-6">
          <CompleteLessonButton lessonId={lesson.id} />
        </div>
        <LinkedExercises exercises={lesson.exercises} />
      </article>
    </Page>
  );
}

/** Shown when the catalogue cannot be reached. */
export async function LearnErrorView() {
  const t = await getTranslations('learn.errors');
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
