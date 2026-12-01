import type { CheckinDraft, CheckinInput, CheckinTag } from '@/features/checkins/types';

/** One question per screen, in this order. */
export const CHECKIN_STEPS = ['feeling', 'intensity', 'tags', 'note'] as const;
export type CheckinStep = (typeof CHECKIN_STEPS)[number];

export const emptyDraft: CheckinDraft = { feeling: null, intensity: null, tags: [], note: '' };

/** The screens this draft goes through. Intensity is skipped when no feeling was chosen. */
export function visibleSteps(draft: CheckinDraft): CheckinStep[] {
  return CHECKIN_STEPS.filter((step) => step !== 'intensity' || draft.feeling !== null);
}

/** The next screen, or null after the last one. */
export function nextCheckinStep(step: CheckinStep, draft: CheckinDraft): CheckinStep | null {
  const steps = visibleSteps(draft);
  return steps[steps.indexOf(step) + 1] ?? null;
}

/** The previous screen, or null on the first one. */
export function previousCheckinStep(step: CheckinStep, draft: CheckinDraft): CheckinStep | null {
  const steps = visibleSteps(draft);
  const index = steps.indexOf(step);
  return index > 0 ? (steps[index - 1] ?? null) : null;
}

export function toggleTag(tags: CheckinTag[], tag: CheckinTag): CheckinTag[] {
  return tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag];
}

/**
 * The request body, or null when there is nothing to store (everything skipped, or only a note
 * while private notes are off). The note is sent only when private notes are on.
 */
export function buildCheckinInput(draft: CheckinDraft, notesEnabled: boolean): CheckinInput | null {
  const note = notesEnabled ? draft.note.trim() : '';
  const input: CheckinInput = {
    feeling: draft.feeling,
    intensity: draft.feeling === null ? null : draft.intensity,
    tags: draft.tags,
    note: note === '' ? null : note,
  };
  if (input.feeling === null && input.tags.length === 0 && input.note === null) return null;
  return input;
}
