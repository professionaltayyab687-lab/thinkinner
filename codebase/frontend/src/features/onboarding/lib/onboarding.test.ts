import { describe, expect, it } from 'vitest';

import {
  consentDecisions,
  onboardingModeFor,
  stepsFor,
  visibleConsents,
} from '@/features/onboarding/lib/onboarding';
import { privacyFormSchema } from '@/features/onboarding/schemas';
import type { ConsentVersion } from '@/features/onboarding/types';

function version(key: ConsentVersion['key'], v: number, required: boolean): ConsentVersion {
  return {
    key,
    version: v,
    title: key,
    summary: 'S',
    documentPath: `/legal/${key}`,
    required,
    publishedAt: '2026-11-26T10:00:00.000Z',
  };
}

const versions = [
  version('terms', 1, true),
  version('privacy', 2, true),
  version('private_entries_storage', 1, false),
];

describe('onboardingModeFor', () => {
  it('sends a user who has not finished onboarding through the full flow', () => {
    expect(onboardingModeFor({ onboardingCompleted: false, needsConsent: [] })).toBe('full');
    expect(onboardingModeFor({ onboardingCompleted: false, needsConsent: ['privacy'] })).toBe(
      'full',
    );
  });

  it('asks a finished user to re-consent when a required document changed', () => {
    expect(onboardingModeFor({ onboardingCompleted: true, needsConsent: ['privacy'] })).toBe(
      'reconsent',
    );
  });

  it('lets a finished user with current consents through', () => {
    expect(onboardingModeFor({ onboardingCompleted: true, needsConsent: [] })).toBeNull();
  });
});

describe('stepsFor', () => {
  it('has four steps for full onboarding and only privacy for re-consent', () => {
    expect(stepsFor('full')).toEqual(['about', 'language', 'intents', 'privacy']);
    expect(stepsFor('reconsent')).toEqual(['privacy']);
  });
});

describe('visibleConsents', () => {
  it('shows every key in full onboarding', () => {
    expect(visibleConsents(versions, 'full', [])).toEqual(versions);
  });

  it('shows only the required keys still needed when re-consenting', () => {
    expect(visibleConsents(versions, 'reconsent', ['privacy']).map((v) => v.key)).toEqual([
      'privacy',
    ]);
  });
});

describe('consentDecisions', () => {
  it('records each shown key at its version, optional ones included', () => {
    expect(
      consentDecisions(versions, { terms: true, privacy: true, private_entries_storage: false }),
    ).toEqual([
      { key: 'terms', version: 1, granted: true },
      { key: 'privacy', version: 2, granted: true },
      { key: 'private_entries_storage', version: 1, granted: false },
    ]);
  });
});

describe('privacyFormSchema', () => {
  const schema = privacyFormSchema(['terms', 'privacy']);

  it('accepts required keys checked and the optional one unchecked', () => {
    expect(
      schema.safeParse({ terms: true, privacy: true, private_entries_storage: false }).success,
    ).toBe(true);
  });

  it('flags each unchecked required key with the "required" message', () => {
    const result = schema.safeParse({
      terms: false,
      privacy: false,
      private_entries_storage: true,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => [i.path[0], i.message])).toEqual([
      ['terms', 'required'],
      ['privacy', 'required'],
    ]);
  });

  it('checks only the keys it is given', () => {
    expect(
      privacyFormSchema(['privacy']).safeParse({
        terms: false,
        privacy: true,
        private_entries_storage: false,
      }).success,
    ).toBe(true);
  });
});
