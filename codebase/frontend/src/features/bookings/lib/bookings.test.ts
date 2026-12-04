import { describe, expect, it } from 'vitest';

import { canCancel, groupByDay } from '@/features/bookings/lib/bookings';

const now = new Date('2026-12-04T10:00:00.000Z');
const later = '2026-12-04T11:00:00.000Z';
const earlier = '2026-12-04T09:00:00.000Z';

describe('canCancel', () => {
  it('allows only requested or confirmed sessions that have not started', () => {
    expect(canCancel({ status: 'requested', startsAt: later }, now)).toBe(true);
    expect(canCancel({ status: 'confirmed', startsAt: later }, now)).toBe(true);
    expect(canCancel({ status: 'confirmed', startsAt: earlier }, now)).toBe(false);
    expect(canCancel({ status: 'declined', startsAt: later }, now)).toBe(false);
    expect(canCancel({ status: 'completed', startsAt: later }, now)).toBe(false);
  });
});

describe('groupByDay', () => {
  it("groups by calendar day in the viewer's time zone", () => {
    // 20:00 UTC is already the next day in Karachi (UTC+5).
    const slots = [
      { startsAt: '2026-12-04T10:00:00.000Z' },
      { startsAt: '2026-12-04T20:00:00.000Z' },
      { startsAt: '2026-12-05T05:00:00.000Z' },
    ];

    expect(groupByDay(slots, 'Asia/Karachi').map((g) => [g.day, g.slots.length])).toEqual([
      ['2026-12-04', 1],
      ['2026-12-05', 2],
    ]);
    expect(groupByDay(slots, 'UTC').map((g) => [g.day, g.slots.length])).toEqual([
      ['2026-12-04', 2],
      ['2026-12-05', 1],
    ]);
  });
});
