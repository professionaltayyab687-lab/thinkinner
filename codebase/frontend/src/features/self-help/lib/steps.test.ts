import { describe, expect, it } from 'vitest';

import {
  breathingPosition,
  circleScale,
  formatClock,
  isLastStep,
  nextStep,
  previousStep,
  startSteps,
} from '@/features/self-help/lib/steps';

describe('step navigation', () => {
  it('starts on the first step', () => {
    expect(startSteps(3)).toEqual({ index: 0, total: 3, done: false });
  });

  it('moves forward and finishes after the last step', () => {
    let state = startSteps(2);
    state = nextStep(state);
    expect(state).toEqual({ index: 1, total: 2, done: false });
    expect(isLastStep(state)).toBe(true);
    state = nextStep(state);
    expect(state.done).toBe(true);
    expect(nextStep(state)).toBe(state);
  });

  it('goes back but never before the first step', () => {
    expect(previousStep(startSteps(3)).index).toBe(0);
    expect(previousStep(nextStep(startSteps(3))).index).toBe(0);
  });

  it('going back from the end returns to the last step', () => {
    const done = nextStep(startSteps(1));
    expect(previousStep(done)).toEqual({ index: 0, total: 1, done: false });
  });

  it('treats an empty exercise as one step', () => {
    expect(startSteps(0).total).toBe(1);
  });
});

describe('breathing timing', () => {
  const phases = [{ seconds: 4 }, { seconds: 2 }, { seconds: 6 }];

  it('finds the phase and the seconds left in the repeating cycle', () => {
    expect(breathingPosition(phases, 0)).toEqual({ phaseIndex: 0, secondsLeft: 4 });
    expect(breathingPosition(phases, 3)).toEqual({ phaseIndex: 0, secondsLeft: 1 });
    expect(breathingPosition(phases, 4)).toEqual({ phaseIndex: 1, secondsLeft: 2 });
    expect(breathingPosition(phases, 6)).toEqual({ phaseIndex: 2, secondsLeft: 6 });
    expect(breathingPosition(phases, 12)).toEqual({ phaseIndex: 0, secondsLeft: 4 });
  });

  it('grows while breathing in and shrinks while breathing out', () => {
    expect(circleScale('inhale', 0, 'scale-75')).toBe('scale-75');
    expect(circleScale('inhale', 1, 'scale-75')).toBe('scale-125');
    expect(circleScale('exhale', 1, 'scale-125')).toBe('scale-75');
    expect(circleScale('hold', 0.5, 'scale-125')).toBe('scale-125');
  });

  it('formats the time left', () => {
    expect(formatClock(125)).toBe('2:05');
    expect(formatClock(-3)).toBe('0:00');
  });
});
