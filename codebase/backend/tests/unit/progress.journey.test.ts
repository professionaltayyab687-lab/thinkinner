import { describe, expect, it } from 'vitest';
import {
  buildSuggestionCandidates,
  countSince,
  periodStarts,
} from '../../src/modules/progress/progress.journey.js';

describe('periodStarts (Pakistan time, UTC+5)', () => {
  it('starts the week on Monday 00:00 PKT and the month on the 1st', () => {
    // Wednesday 2026-12-02 12:00 PKT.
    const { weekStart, monthStart } = periodStarts(new Date('2026-12-02T07:00:00Z'));
    expect(weekStart.toISOString()).toBe('2026-11-29T19:00:00.000Z'); // Mon 30 Nov 00:00 PKT
    expect(monthStart.toISOString()).toBe('2026-11-30T19:00:00.000Z'); // Tue 1 Dec 00:00 PKT
  });

  it('uses the Pakistan date, not the UTC date, near midnight', () => {
    // Sunday 2026-11-29 21:00 UTC is already Monday 30 Nov 02:00 in Pakistan.
    const { weekStart } = periodStarts(new Date('2026-11-29T21:00:00Z'));
    expect(weekStart.toISOString()).toBe('2026-11-29T19:00:00.000Z');
  });

  it('treats Sunday as the last day of the week', () => {
    // Sunday 2026-12-06 12:00 PKT belongs to the week that started Monday 30 Nov.
    const { weekStart } = periodStarts(new Date('2026-12-06T07:00:00Z'));
    expect(weekStart.toISOString()).toBe('2026-11-29T19:00:00.000Z');
  });
});

describe('countSince', () => {
  it('counts timestamps at or after the start of each period', () => {
    const { weekStart, monthStart } = periodStarts(new Date('2026-12-02T07:00:00Z'));
    const times = [
      '2026-11-29T18:59:59Z', // Sun 29 Nov 23:59 PKT: last week, last month
      '2026-11-29T19:00:00Z', // Mon 30 Nov 00:00 PKT: this week, last month
      '2026-11-30T19:00:00Z', // Tue 1 Dec 00:00 PKT: this week, this month
      '2026-12-02T06:00:00Z',
    ];
    expect(countSince(times, weekStart)).toBe(3);
    expect(countSince(times, monthStart)).toBe(2);
    expect(countSince([], weekStart)).toBe(0);
  });
});

describe('buildSuggestionCandidates', () => {
  it('puts latest check-in tags first, then intents, then the default', () => {
    const candidates = buildSuggestionCandidates({
      latestCheckinTags: ['studies'],
      intents: ['manage_stress'],
    });
    expect(candidates).toEqual([
      {
        target: 'topic_lesson',
        slug: 'academic-pressure',
        reason: 'checkin_tag',
        basis: 'studies',
      },
      { target: 'topic', slug: 'stress', reason: 'intent', basis: 'manage_stress' },
      { target: 'exercise', slug: 'slow-breathing', reason: 'default', basis: null },
    ]);
  });

  it('removes duplicates, keeping the highest-priority reason', () => {
    const candidates = buildSuggestionCandidates({
      latestCheckinTags: ['work', 'money', 'family', 'relationships'],
      intents: ['manage_stress', 'practise'],
    });
    expect(candidates.map((c) => [c.slug, c.reason, c.basis])).toEqual([
      ['stress', 'checkin_tag', 'work'],
      ['loneliness', 'checkin_tag', 'family'],
      ['slow-breathing', 'intent', 'practise'],
    ]);
  });

  it('always offers the default when there is no other signal', () => {
    expect(buildSuggestionCandidates({ latestCheckinTags: [], intents: [] })).toEqual([
      { target: 'exercise', slug: 'slow-breathing', reason: 'default', basis: null },
    ]);
  });

  it('skips intents without a rule', () => {
    const candidates = buildSuggestionCandidates({
      latestCheckinTags: [],
      intents: ['find_professional'],
    });
    expect(candidates.map((c) => c.reason)).toEqual(['default']);
  });
});
