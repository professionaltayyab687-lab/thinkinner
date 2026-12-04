'use client';

import { useFormatter } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';
import { useUserTimeZone } from '@/hooks/use-user-time-zone';

/** A date and time in the user's own time zone. */
export function LocalDateTime({ iso }: { iso: string }) {
  const format = useFormatter();
  const timeZone = useUserTimeZone();
  if (!timeZone) return <Skeleton className="inline-block h-4 w-32" />;
  return (
    <time dateTime={iso}>
      {format.dateTime(new Date(iso), {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        timeZone,
      })}
    </time>
  );
}
