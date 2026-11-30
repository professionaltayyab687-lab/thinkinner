import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { fetchLessons, fetchTopic, LearnErrorView, TopicView } from '@/features/learn';

// Generic title: tab titles must not reveal what someone is reading about.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('learn');
  return { title: t('title') };
}

export default async function TopicRoute({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: slug } = await params;

  let data;
  try {
    const topic = await fetchTopic(slug);
    data = topic ? { topic, lessons: await fetchLessons({ topic: topic.slug }) } : null;
  } catch {
    return <LearnErrorView />;
  }
  if (!data) notFound();
  return <TopicView topic={data.topic} lessons={data.lessons} />;
}
