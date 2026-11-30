import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { useAdminLesson } from '@/features/content/api/content';
import { ContentEditLayout } from '@/features/content/components/content-edit-layout';
import { EditorialActions } from '@/features/content/components/editorial-actions';
import { LessonFormView } from '@/features/content/components/lesson-form';

const EDITABLE = new Set(['draft', 'in_review']);

/** `/content/lessons/new` and `/content/lessons/:id`. */
export default function LessonEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lessonId = id && id !== 'new' ? id : undefined;
  const query = useAdminLesson(lessonId);
  const [dirty, setDirty] = useState(false);
  const lesson = query.data;
  const editable = lesson ? EDITABLE.has(lesson.status) : true;

  return (
    <ContentEditLayout
      backTo="/content/lessons"
      backLabel="Back to lessons"
      newTitle="New lesson"
      item={lesson}
      isLoading={lessonId !== undefined && query.isPending}
      error={query.error}
      editable={editable}
      actions={
        lesson ? (
          <EditorialActions
            kind="lessons"
            id={lesson.id}
            title={lesson.title}
            status={lesson.status}
            disabled={dirty}
            onDeleted={() => void navigate('/content/lessons')}
          />
        ) : null
      }
    >
      <LessonFormView
        // Remount when switching lessons so the form never mixes two records.
        key={lesson?.id ?? 'new'}
        lesson={lesson}
        editable={editable}
        onDirtyChange={setDirty}
        onSaved={(saved) => {
          if (!lessonId) void navigate(`/content/lessons/${saved.id}`, { replace: true });
        }}
      />
    </ContentEditLayout>
  );
}
