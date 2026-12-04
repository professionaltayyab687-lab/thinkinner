/** How far ahead the portal adds and lists slots (the API lists at most 92 days). */
export const SLOT_DAYS_AHEAD = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

export type NewSlot = { startsAt: string; endsAt: string };

/**
 * One slot per week for `weeks` weeks, at the same local wall-clock time. `date` is `YYYY-MM-DD`
 * and `time` is `HH:mm`, both in the browser's time zone.
 */
export function buildWeeklySlots(input: {
  date: string;
  time: string;
  durationMinutes: number;
  weeks: number;
}): NewSlot[] {
  const first = new Date(`${input.date}T${input.time}`);
  return Array.from({ length: input.weeks }, (_, week) => {
    const start = new Date(first);
    start.setDate(start.getDate() + week * 7);
    const end = new Date(start.getTime() + input.durationMinutes * 60_000);
    return { startsAt: start.toISOString(), endsAt: end.toISOString() };
  });
}

/** `past` or `tooFar` when any slot falls outside the window the portal handles. */
export function slotRangeProblem(
  slots: readonly NewSlot[],
  now: Date = new Date(),
): 'past' | 'tooFar' | null {
  const limit = now.getTime() + SLOT_DAYS_AHEAD * DAY_MS;
  if (slots.some((s) => Date.parse(s.startsAt) <= now.getTime())) return 'past';
  if (slots.some((s) => Date.parse(s.startsAt) > limit)) return 'tooFar';
  return null;
}
