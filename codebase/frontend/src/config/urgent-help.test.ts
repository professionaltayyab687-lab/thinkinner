import { describe, expect, it } from 'vitest';

import {
  URGENT_HELP_ENTRIES,
  verifiedUrgentHelpEntries,
  type UrgentHelpEntry,
} from '@/config/urgent-help';

const base: UrgentHelpEntry = {
  name: 'Example line',
  phone: '000',
  hours: '24 hours',
  coverage: 'Nationwide',
  verified: true,
  verifiedAt: '2026-01-01',
};

describe('verifiedUrgentHelpEntries', () => {
  it('keeps only verified entries with a verification date', () => {
    const entries: UrgentHelpEntry[] = [
      base,
      { ...base, name: 'Unverified', verified: false },
      { ...base, name: 'No date', verifiedAt: null },
      { ...base, name: 'Unverified, no date', verified: false, verifiedAt: null },
    ];
    expect(verifiedUrgentHelpEntries(entries).map((entry) => entry.name)).toEqual([
      'Example line',
    ]);
  });

  it('returns nothing when no entry is verified', () => {
    expect(verifiedUrgentHelpEntries([{ ...base, verified: false }])).toEqual([]);
  });

  it('never exposes an unverified entry from the shipped config', () => {
    for (const entry of verifiedUrgentHelpEntries()) {
      expect(entry.verified).toBe(true);
      expect(entry.verifiedAt).not.toBeNull();
    }
    expect(verifiedUrgentHelpEntries().length).toBeLessThanOrEqual(URGENT_HELP_ENTRIES.length);
  });
});
