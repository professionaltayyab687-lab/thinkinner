/** Values of the `checkins.feeling` check constraint (checkins migration). Neutral words only. */
export const CHECKIN_FEELINGS = [
  'calm',
  'okay',
  'tired',
  'stressed',
  'anxious',
  'low',
  'overwhelmed',
  'hopeful',
] as const;

/** Values allowed in `checkins.tags` (checkins migration): what the check-in is about. */
export const CHECKIN_TAGS = [
  'studies',
  'family',
  'sleep',
  'relationships',
  'work',
  'health',
  'money',
  'other',
] as const;

export type CheckinFeeling = (typeof CHECKIN_FEELINGS)[number];
export type CheckinTag = (typeof CHECKIN_TAGS)[number];

/** The note is SENSITIVE: never log, audit or send it anywhere except back to its owner. */
export type Checkin = {
  id: string;
  feeling: CheckinFeeling | null;
  intensity: number | null;
  tags: CheckinTag[];
  note: string | null;
  createdAt: string;
};

export type CheckinInput = {
  feeling: CheckinFeeling | null;
  intensity: number | null;
  tags: CheckinTag[];
  note: string | null;
};

/** POST response: the stored check-in and whether the note was kept. */
export type CreatedCheckin = Checkin & { noteSaved: boolean };

export type CheckinFilters = { from?: string | undefined; to?: string | undefined };
