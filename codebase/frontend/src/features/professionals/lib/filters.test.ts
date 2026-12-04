import { describe, expect, it } from 'vitest';

import { hasFilters, parseDirectoryFilters } from '@/features/professionals/lib/filters';

describe('parseDirectoryFilters', () => {
  it('reads known values and converts numbers', () => {
    const filters = parseDirectoryFilters({
      gender: 'female',
      maxFee: '5000',
      availableWithinDays: '7',
    });

    expect(filters).toMatchObject({ gender: 'female', maxFee: 5000, availableWithinDays: 7 });
    expect(hasFilters(filters)).toBe(true);
  });

  it('treats empty, unknown and repeated values as no filter', () => {
    const filters = parseDirectoryFilters({
      type: 'wizard',
      gender: '',
      maxFee: '1234',
      availableWithinDays: '',
      language: ['a', 'b'],
    });

    expect(hasFilters(filters)).toBe(false);
  });
});
