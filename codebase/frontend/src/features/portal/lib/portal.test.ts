import { describe, expect, it } from 'vitest';

import { isReadyToSubmit, toFormValues, toProfileUpdate } from '@/features/portal/lib/profile';
import { buildWeeklySlots, slotRangeProblem } from '@/features/portal/lib/slots';
import type { OwnProfile } from '@/features/portal/types';

const profile: OwnProfile = {
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  displayName: 'Example',
  title: null,
  bio: null,
  approach: null,
  specialties: [],
  languages: [],
  gender: 'unspecified',
  sessionFormats: [],
  feePkr: null,
  sessionMinutes: 50,
  cancellationPolicy: null,
  city: null,
  verificationStatus: 'invited',
};

describe('profile form mapping', () => {
  it('round-trips empty fields and an unset fee', () => {
    const values = toFormValues(profile);

    expect(values).toMatchObject({ title: '', feePkr: '', sessionMinutes: '50' });
    expect(toProfileUpdate(values)).toMatchObject({ feePkr: null, sessionMinutes: 50 });
    expect(toProfileUpdate({ ...values, feePkr: '0' }).feePkr).toBe(0);
  });

  it('needs a bio, a language and a session format before submitting', () => {
    const values = toFormValues(profile);
    const complete = {
      ...values,
      bio: 'About me',
      languages: ['English'],
      sessionFormats: ['online' as const],
    };

    expect(isReadyToSubmit(complete)).toBe(true);
    expect(isReadyToSubmit({ ...complete, bio: '  ' })).toBe(false);
    expect(isReadyToSubmit({ ...complete, languages: [] })).toBe(false);
    expect(isReadyToSubmit({ ...complete, sessionFormats: [] })).toBe(false);
  });
});

describe('availability slots', () => {
  it('repeats the same local time weekly', () => {
    const slots = buildWeeklySlots({
      date: '2026-12-07',
      time: '10:00',
      durationMinutes: 50,
      weeks: 3,
    });

    expect(slots.map((s) => new Date(s.startsAt).getDate())).toEqual([7, 14, 21]);
    expect(slots.map((s) => new Date(s.startsAt).getHours())).toEqual([10, 10, 10]);
    expect(slots.map((s) => Date.parse(s.endsAt) - Date.parse(s.startsAt))).toEqual([
      3_000_000, 3_000_000, 3_000_000,
    ]);
  });

  it('flags past and too distant slots', () => {
    const now = new Date('2026-12-04T10:00:00.000Z');
    const at = (startsAt: string) => [{ startsAt, endsAt: startsAt }];

    expect(slotRangeProblem(at('2026-12-04T09:00:00.000Z'), now)).toBe('past');
    expect(slotRangeProblem(at('2027-04-01T09:00:00.000Z'), now)).toBe('tooFar');
    expect(slotRangeProblem(at('2026-12-10T09:00:00.000Z'), now)).toBeNull();
  });
});
