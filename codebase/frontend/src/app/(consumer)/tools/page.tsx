import type { Metadata } from 'next';
import { ListChecksIcon } from 'lucide-react';

import { PlaceholderPage, placeholderTitle } from '@/components/layout/placeholder-page';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await placeholderTitle('tools') };
}

/** Placeholder until the tools feature lands. */
export default function ToolsRoute() {
  return <PlaceholderPage page="tools" icon={ListChecksIcon} />;
}
