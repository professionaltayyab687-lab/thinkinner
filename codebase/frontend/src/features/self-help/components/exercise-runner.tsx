'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCurrentUser } from '@/features/auth';
import { useCompleteExercise } from '@/features/self-help/api/progress';
import { BreathingExercise } from '@/features/self-help/components/breathing-exercise';
import { DoneScreen } from '@/features/self-help/components/done-screen';
import { ExerciseFrame } from '@/features/self-help/components/exercise-frame';
import { GroundingExercise } from '@/features/self-help/components/grounding-exercise';
import { WritingExercise } from '@/features/self-help/components/writing-exercise';
import type { Exercise } from '@/features/self-help/types';

/** Runs an exercise by type inside the shared frame and records completion at the end. */
export function ExerciseRunner({ exercise }: { exercise: Exercise }) {
  const t = useTranslations('tools');
  const user = useCurrentUser();
  const complete = useCompleteExercise(exercise.id);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  // Remount the exercise to start again from the first step.
  const [round, setRound] = useState(0);
  const [breathingRunning, setBreathingRunning] = useState(false);

  const { mutate } = complete;
  const finish = useCallback(() => {
    setFinished(true);
    setPaused(false);
    mutate();
  }, [mutate]);

  // Breathing can only pause while the timer runs; step exercises can pause any time.
  const canPause = !finished && (exercise.type !== 'breathing' || breathingRunning);

  let body;
  if (finished) {
    body = (
      <DoneScreen
        completeError={complete.isError}
        isSaving={complete.isPending}
        onRetry={() => mutate()}
        onAgain={() => {
          complete.reset();
          setFinished(false);
          setRound((r) => r + 1);
        }}
      />
    );
  } else if (exercise.type === 'breathing') {
    body = (
      <BreathingExercise
        key={round}
        steps={exercise.steps}
        defaultMinutes={exercise.durationMinutes}
        paused={paused}
        onRunningChange={setBreathingRunning}
        onFinish={finish}
      />
    );
  } else if (exercise.type === 'grounding') {
    body = <GroundingExercise key={round} steps={exercise.steps} onFinish={finish} />;
  } else {
    body = (
      <WritingExercise
        key={round}
        exercise={exercise}
        savePrivateEntries={user.data?.savePrivateEntries}
        onFinish={finish}
      />
    );
  }

  return (
    <ExerciseFrame exercise={exercise} paused={paused} onPausedChange={setPaused} canPause={canPause}>
      {exercise.isDemo ? (
        <Alert variant="info">
          <AlertDescription>{t('demoNote')}</AlertDescription>
        </Alert>
      ) : null}
      {body}
    </ExerciseFrame>
  );
}
