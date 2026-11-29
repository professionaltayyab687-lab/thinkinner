import type { Metadata } from 'next';
import { BookOpenIcon } from 'lucide-react';

import { PlaceholderPage, placeholderTitle } from '@/components/layout/placeholder-page';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await placeholderTitle('learn') };
}

/** Placeholder until the learn feature lands. */
export default function LearnRoute() {
  return <PlaceholderPage page="learn" icon={BookOpenIcon} />;
}
