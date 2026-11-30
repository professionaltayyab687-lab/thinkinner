'use client';

import { CheckCircle2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useExerciseCompletions } from '@/features/self-help/api/progress';

/** "You've practised this N times" once the caller has completed it. No streaks. */
export function PractisedMark({ exerciseId }: { exerciseId: string }) {
  const t = useTranslations('tools');
  const completions = useExerciseCompletions();
  const count = completions.data?.find((c) => c.exerciseId === exerciseId)?.count ?? 0;
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-body-sm font-semibold text-success">
      <CheckCircle2Icon className="size-4" aria-hidden="true" />
      {t('practised', { count })}
    </span>
  );
}
