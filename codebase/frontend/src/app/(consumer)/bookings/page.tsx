import type { Metadata } from 'next';
import { CalendarIcon } from 'lucide-react';

import { PlaceholderPage, placeholderTitle } from '@/components/layout/placeholder-page';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await placeholderTitle('bookings') };
}

/** Placeholder until the bookings feature lands. */
export default function BookingsRoute() {
  return <PlaceholderPage page="bookings" icon={CalendarIcon} />;
}
