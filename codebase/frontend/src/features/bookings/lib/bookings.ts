import type { Booking } from '@/features/bookings/types';

/** The API allows cancelling a requested or confirmed session only before it starts. */
export function canCancel(
  booking: Pick<Booking, 'status' | 'startsAt'>,
  now: Date = new Date(),
): boolean {
  const active = booking.status === 'requested' || booking.status === 'confirmed';
  return active && new Date(booking.startsAt).getTime() > now.getTime();
}

/** Groups slots (already soonest first) by calendar day in the given time zone. */
export function groupByDay<T extends { startsAt: string }>(
  slots: readonly T[],
  timeZone: string,
): { day: string; startsAt: string; slots: T[] }[] {
  const dayKey = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const days = new Map<string, { day: string; startsAt: string; slots: T[] }>();
  for (const slot of slots) {
    const day = dayKey.format(new Date(slot.startsAt));
    const group = days.get(day);
    if (group) group.slots.push(slot);
    else days.set(day, { day, startsAt: slot.startsAt, slots: [slot] });
  }
  return [...days.values()];
}
