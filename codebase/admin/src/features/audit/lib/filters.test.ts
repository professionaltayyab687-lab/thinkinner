import { describe, expect, it } from 'vitest';

import { EMPTY_FILTERS, filtersFromParams, toApiFilters } from '@/features/audit/lib/filters';

const ACTOR_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

describe('filtersFromParams', () => {
  it('reads valid filters from the URL', () => {
    const params = new URLSearchParams({
      action: 'user.deleted',
      actorId: ACTOR_ID,
      from: '2026-11-01',
      to: '2026-11-27',
    });

    expect(filtersFromParams(params)).toEqual({
      action: 'user.deleted',
      actorId: ACTOR_ID,
      from: '2026-11-01',
      to: '2026-11-27',
    });
  });

  it('fills missing params with empty values', () => {
    expect(filtersFromParams(new URLSearchParams('action=user.deleted'))).toEqual({
      ...EMPTY_FILTERS,
      action: 'user.deleted',
    });
  });

  it.each([
    ['a malformed action', 'action=DROP TABLE'],
    ['a partial actor id', 'actorId=9a8b7c6d'],
    ['a start date after the end date', 'from=2026-11-27&to=2026-11-01'],
    ['a malformed date', 'from=27-11-2026'],
  ])('falls back to empty filters for %s', (_label, query) => {
    expect(filtersFromParams(new URLSearchParams(query))).toEqual(EMPTY_FILTERS);
  });
});

describe('toApiFilters', () => {
  it('drops empty fields', () => {
    expect(toApiFilters(EMPTY_FILTERS)).toEqual({
      action: undefined,
      actorId: undefined,
      from: undefined,
      to: undefined,
    });
  });

  it('turns dates into the start and end of the local day', () => {
    const result = toApiFilters({ ...EMPTY_FILTERS, from: '2026-11-01', to: '2026-11-27' });

    expect(result.from).toBe(new Date(2026, 10, 1, 0, 0, 0, 0).toISOString());
    expect(result.to).toBe(new Date(2026, 10, 27, 23, 59, 59, 999).toISOString());
  });
});
