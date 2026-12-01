import { describe, expect, it } from 'vitest';

import {
  buildCheckinInput,
  emptyDraft,
  nextCheckinStep,
  previousCheckinStep,
  visibleSteps,
} from '@/features/checkins/lib/flow';

describe('check-in steps', () => {
  it('skips intensity when no feeling was chosen', () => {
    expect(visibleSteps(emptyDraft)).toEqual(['feeling', 'tags', 'note']);
    expect(nextCheckinStep('feeling', emptyDraft)).toBe('tags');
    expect(previousCheckinStep('tags', emptyDraft)).toBe('feeling');
  });

  it('asks for intensity after a feeling', () => {
    const draft = { ...emptyDraft, feeling: 'tired' as const };
    expect(nextCheckinStep('feeling', draft)).toBe('intensity');
    expect(nextCheckinStep('intensity', draft)).toBe('tags');
  });

  it('ends after the note and has nothing before the feeling', () => {
    expect(nextCheckinStep('note', emptyDraft)).toBeNull();
    expect(previousCheckinStep('feeling', emptyDraft)).toBeNull();
  });
});

describe('buildCheckinInput (skip paths)', () => {
  it('stores nothing when every step was skipped', () => {
    expect(buildCheckinInput(emptyDraft, true)).toBeNull();
  });

  it('stores nothing when only a note was written and private notes are off', () => {
    expect(buildCheckinInput({ ...emptyDraft, note: 'Just this' }, false)).toBeNull();
  });

  it('treats a whitespace-only note as no note', () => {
    expect(buildCheckinInput({ ...emptyDraft, note: '   ' }, true)).toBeNull();
  });

  it('never sends the note when private notes are off', () => {
    expect(
      buildCheckinInput({ ...emptyDraft, tags: ['sleep'], note: 'Private thought' }, false),
    ).toEqual({ feeling: null, intensity: null, tags: ['sleep'], note: null });
  });

  it('sends a trimmed note when private notes are on', () => {
    expect(buildCheckinInput({ ...emptyDraft, note: '  Kept  ' }, true)).toEqual({
      feeling: null,
      intensity: null,
      tags: [],
      note: 'Kept',
    });
  });

  it('drops intensity when the feeling was skipped', () => {
    expect(buildCheckinInput({ ...emptyDraft, intensity: 4, tags: ['work'] }, true)).toEqual({
      feeling: null,
      intensity: null,
      tags: ['work'],
      note: null,
    });
  });

  it('keeps a feeling with its intensity', () => {
    expect(buildCheckinInput({ ...emptyDraft, feeling: 'calm', intensity: 2 }, false)).toEqual({
      feeling: 'calm',
      intensity: 2,
      tags: [],
      note: null,
    });
  });
});
