import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { fetchLesson, LearnErrorView, LessonView } from '@/features/learn';

// Generic title: tab titles must not reveal what someone is reading about.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('learn.lesson');
  return { title: t('metaTitle') };
}

export default async function LessonRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let lesson;
  try {
    lesson = await fetchLesson(slug);
  } catch {
    return <LearnErrorView />;
  }
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}
