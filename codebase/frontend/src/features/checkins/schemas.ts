import { z } from 'zod';

/** Values of the `checkins.feeling` check (backend `CHECKIN_FEELINGS`). Neutral words only. */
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

/** Values allowed in `checkins.tags` (backend `CHECKIN_TAGS`): what the check-in is about. */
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

export const CHECKIN_INTENSITIES = [1, 2, 3, 4, 5] as const;

export const NOTE_MAX_LENGTH = 2000;

/** A stored check-in (`GET /me/checkins` item). The note is sensitive: never log it. */
export const checkinSchema = z.object({
  id: z.uuid(),
  feeling: z.enum(CHECKIN_FEELINGS).nullable(),
  intensity: z.number().int().nullable(),
  tags: z.array(z.enum(CHECKIN_TAGS)),
  note: z.string().nullable(),
  createdAt: z.string(),
});

/** `POST /me/checkins` response. */
export const createdCheckinSchema = checkinSchema.extend({ noteSaved: z.boolean() });
