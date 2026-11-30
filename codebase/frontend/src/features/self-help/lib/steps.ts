/** Step-by-step navigation for grounding, reflection and thought record screens. */
export type StepState = { index: number; total: number; done: boolean };

export function startSteps(total: number): StepState {
  return { index: 0, total: Math.max(total, 1), done: false };
}

/** Next screen, or done after the last one. */
export function nextStep(state: StepState): StepState {
  if (state.done) return state;
  if (state.index >= state.total - 1) return { ...state, done: true };
  return { ...state, index: state.index + 1 };
}

/** Previous screen; stays on the first one. */
export function previousStep(state: StepState): StepState {
  if (state.done) return { ...state, done: false };
  return { ...state, index: Math.max(state.index - 1, 0) };
}

export function isLastStep(state: StepState): boolean {
  return state.index === state.total - 1;
}

// Breathing -------------------------------------------------------------------

export type BreathingPhase = { seconds: number };

/**
 * Where a breathing session is after `elapsed` seconds: the phase index in the repeating cycle and
 * the seconds left in that phase. A cycle with no time gives phase 0.
 */
export function breathingPosition(
  phases: readonly BreathingPhase[],
  elapsed: number,
): { phaseIndex: number; secondsLeft: number } {
  const cycle = phases.reduce((sum, p) => sum + p.seconds, 0);
  if (cycle <= 0) return { phaseIndex: 0, secondsLeft: 0 };
  let t = elapsed % cycle;
  for (const [index, phase] of phases.entries()) {
    if (t < phase.seconds) return { phaseIndex: index, secondsLeft: phase.seconds - t };
    t -= phase.seconds;
  }
  return { phaseIndex: 0, secondsLeft: phases[0]?.seconds ?? 0 };
}

/** Scale classes for the breathing circle, smallest to largest (literal for Tailwind). */
export const CIRCLE_SCALES = ['scale-75', 'scale-90', 'scale-100', 'scale-110', 'scale-125'] as const;

/**
 * Circle size for a phase: grows while breathing in, shrinks while breathing out, holds still
 * otherwise. `progress` is 0..1 through the phase.
 */
export function circleScale(
  phase: 'inhale' | 'hold' | 'exhale' | 'rest',
  progress: number,
  previous: (typeof CIRCLE_SCALES)[number],
): (typeof CIRCLE_SCALES)[number] {
  const last = CIRCLE_SCALES.length - 1;
  const step = Math.round(Math.min(Math.max(progress, 0), 1) * last);
  if (phase === 'inhale') return CIRCLE_SCALES[step] ?? 'scale-125';
  if (phase === 'exhale') return CIRCLE_SCALES[last - step] ?? 'scale-75';
  return previous;
}

/** `m:ss` for a countdown. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
