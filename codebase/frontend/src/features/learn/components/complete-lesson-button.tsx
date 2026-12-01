'use client';

import { useEffect, useRef } from 'react';
import { CheckCircle2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCompleteLesson, useLessonProgress, useStartLesson } from '@/features/learn/api/progress';
import { isLessonCompleted } from '@/features/learn/lib/progress';

/**
 * "Mark as complete", or a completed note once done. Progress persists on the server.
 * Opening a lesson with no progress yet marks it started (once per mount), for home's "continue".
 */
export function CompleteLessonButton({ lessonId }: { lessonId: string }) {
  const t = useTranslations('learn.lesson');
  const progress = useLessonProgress();
  const complete = useCompleteLesson(lessonId);
  const { mutate: startLesson } = useStartLesson(lessonId);
  const startRequested = useRef(false);

  useEffect(() => {
    if (!progress.isSuccess || startRequested.current) return;
    if (progress.data.some((p) => p.lessonId === lessonId)) return;
    startRequested.current = true;
    startLesson();
  }, [progress.isSuccess, progress.data, lessonId, startLesson]);

  if (progress.isPending) return <Skeleton className="h-11 w-48" />;

  if (isLessonCompleted(progress.data, lessonId)) {
    return (
      <p
        className="inline-flex items-center gap-2 text-body font-semibold text-success"
        role="status"
      >
        <CheckCircle2Icon className="size-5" aria-hidden="true" />
        {t('markedComplete')}
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {progress.isError ? (
        <p className="text-body-sm text-muted-foreground">{t('progressError')}</p>
      ) : null}
      <Button onClick={() => complete.mutate()} loading={complete.isPending}>
        {t('markComplete')}
      </Button>
      {complete.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription>{t('completeError')}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
