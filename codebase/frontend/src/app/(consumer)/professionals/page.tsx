import type { Metadata } from 'next';
import { UsersIcon } from 'lucide-react';

import { PlaceholderPage, placeholderTitle } from '@/components/layout/placeholder-page';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await placeholderTitle('professionals') };
}

/** Placeholder until the professionals feature lands. */
export default function ProfessionalsRoute() {
  return <PlaceholderPage page="professionals" icon={UsersIcon} />;
}
