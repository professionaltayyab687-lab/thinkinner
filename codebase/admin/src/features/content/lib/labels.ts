import type { ContentStatus, ExerciseType } from '@/features/content/types';

export const STATUS_LABEL: Record<ContentStatus, string> = {
  draft: 'Draft',
  in_review: 'In review',
  published: 'Published',
  archived: 'Archived',
};

export const TYPE_LABEL: Record<ExerciseType, string> = {
  breathing: 'Breathing',
  grounding: 'Grounding',
  reflection: 'Reflection',
  thought_record: 'Thought record',
};

export const THOUGHT_FIELD_LABEL: Record<string, string> = {
  situation: 'Situation',
  thought: 'Thought',
  feeling: 'Feeling',
  evidenceFor: 'Evidence for',
  evidenceAgainst: 'Evidence against',
  balancedThought: 'Balanced thought',
};

export const PHASE_LABEL: Record<string, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
  rest: 'Rest',
};
