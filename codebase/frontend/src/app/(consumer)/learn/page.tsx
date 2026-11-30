import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { fetchLessons, fetchTopics, LearnErrorView, LearnHomeView } from '@/features/learn';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('learn');
  return { title: t('title') };
}

export default async function LearnRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { q: rawQ } = await searchParams;
  const q = typeof rawQ === 'string' ? rawQ.trim().slice(0, 100) || undefined : undefined;

  let data;
  try {
    const [topics, results] = await Promise.all([
      fetchTopics(),
      q ? fetchLessons({ q }) : Promise.resolve(null),
    ]);
    data = { topics, results };
  } catch {
    return <LearnErrorView />;
  }
  return <LearnHomeView topics={data.topics} q={q} results={data.results} />;
}
