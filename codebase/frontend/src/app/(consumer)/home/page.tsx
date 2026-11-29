import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { getServerCurrentUser } from '@/features/auth/server';
import { HomeView } from '@/features/home';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('home.meta');
  return { title: t('title') };
}

/** Rendered inside the consumer layout's `<Suspense>`; the user call is shared with `OnboardingGate`. */
export default async function HomePage() {
  const user = await getServerCurrentUser();
  return <HomeView user={user} />;
}
