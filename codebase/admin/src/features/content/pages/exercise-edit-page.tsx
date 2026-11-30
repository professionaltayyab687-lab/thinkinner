import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { useAdminExercise } from '@/features/content/api/content';
import { ContentEditLayout } from '@/features/content/components/content-edit-layout';
import { EditorialActions } from '@/features/content/components/editorial-actions';
import { ExerciseFormView } from '@/features/content/components/exercise-form';

const EDITABLE = new Set(['draft', 'in_review']);

/** `/content/exercises/new` and `/content/exercises/:id`. */
export default function ExerciseEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const exerciseId = id && id !== 'new' ? id : undefined;
  const query = useAdminExercise(exerciseId);
  const [dirty, setDirty] = useState(false);
  const exercise = query.data;
  const editable = exercise ? EDITABLE.has(exercise.status) : true;

  return (
    <ContentEditLayout
      backTo="/content/exercises"
      backLabel="Back to exercises"
      newTitle="New exercise"
      item={exercise}
      isLoading={exerciseId !== undefined && query.isPending}
      error={query.error}
      editable={editable}
      actions={
        exercise ? (
          <EditorialActions
            kind="exercises"
            id={exercise.id}
            title={exercise.title}
            status={exercise.status}
            disabled={dirty}
            onDeleted={() => void navigate('/content/exercises')}
          />
        ) : null
      }
    >
      <ExerciseFormView
        // Remount when switching exercises so the form never mixes two records.
        key={exercise?.id ?? 'new'}
        exercise={exercise}
        editable={editable}
        onDirtyChange={setDirty}
        onSaved={(saved) => {
          if (!exerciseId) void navigate(`/content/exercises/${saved.id}`, { replace: true });
        }}
      />
    </ContentEditLayout>
  );
}
