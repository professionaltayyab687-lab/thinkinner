'use client';

import { CheckCircle2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useLessonProgress } from '@/features/learn/api/progress';
import { isLessonCompleted } from '@/features/learn/lib/progress';

/** "Completed" with an icon, once the caller's progress has loaded; nothing otherwise. */
export function LessonCompletionMark({ lessonId }: { lessonId: string }) {
  const t = useTranslations('learn.lesson');
  const progress = useLessonProgress();
  if (!isLessonCompleted(progress.data, lessonId)) return null;
  return (
    <span className="inline-flex items-center gap-1 text-body-sm font-semibold text-success">
      <CheckCircle2Icon className="size-4" aria-hidden="true" />
      {t('completed')}
    </span>
  );
}
