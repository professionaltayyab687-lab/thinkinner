import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { ExerciseView, fetchExercise, ToolsErrorView } from '@/features/self-help';

// Generic title: tab titles must not reveal which exercise someone is doing.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('tools');
  return { title: t('exerciseMetaTitle') };
}

export default async function ExerciseRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let exercise;
  try {
    exercise = await fetchExercise(slug);
  } catch {
    return <ToolsErrorView />;
  }
  if (!exercise) notFound();
  return <ExerciseView exercise={exercise} />;
}
