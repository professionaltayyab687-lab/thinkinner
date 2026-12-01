import type { z } from 'zod';

import type {
  CHECKIN_FEELINGS,
  CHECKIN_TAGS,
  checkinSchema,
  createdCheckinSchema,
} from '@/features/checkins/schemas';

export type CheckinFeeling = (typeof CHECKIN_FEELINGS)[number];
export type CheckinTag = (typeof CHECKIN_TAGS)[number];
export type Checkin = z.infer<typeof checkinSchema>;
export type CreatedCheckin = z.infer<typeof createdCheckinSchema>;

/** Body of `POST /me/checkins`. */
export type CheckinInput = {
  feeling: CheckinFeeling | null;
  intensity: number | null;
  tags: CheckinTag[];
  note: string | null;
};

/** What the user has chosen so far; everything is optional. */
export type CheckinDraft = {
  feeling: CheckinFeeling | null;
  intensity: number | null;
  tags: CheckinTag[];
  note: string;
};
