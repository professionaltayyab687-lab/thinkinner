import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { fetchExercises, ToolsErrorView, ToolsListView } from '@/features/self-help';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('tools');
  return { title: t('title') };
}

export default async function ToolsRoute() {
  let exercises;
  try {
    exercises = await fetchExercises();
  } catch {
    return <ToolsErrorView />;
  }
  return <ToolsListView exercises={exercises} />;
}
