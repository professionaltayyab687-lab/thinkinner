import type { Metadata } from 'next';
import { RouteIcon } from 'lucide-react';

import { PlaceholderPage, placeholderTitle } from '@/components/layout/placeholder-page';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await placeholderTitle('journey') };
}

/** Placeholder until the journey feature lands. */
export default function JourneyRoute() {
  return <PlaceholderPage page="journey" icon={RouteIcon} />;
}
