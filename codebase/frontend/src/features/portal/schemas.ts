import { z } from 'zod';

import { GENDERS, SESSION_FORMATS } from '@/constants/professionals';

export const VERIFICATION_STATUSES = [
  'invited',
  'pending',
  'verified',
  'rejected',
  'suspended',
] as const;

/** `GET /me/professional-profile` (only the fields the portal uses). */
export const ownProfileSchema = z.object({
  id: z.uuid(),
  displayName: z.string(),
  title: z.string().nullable(),
  bio: z.string().nullable(),
  approach: z.string().nullable(),
  specialties: z.array(z.string()),
  languages: z.array(z.string()),
  gender: z.enum(GENDERS),
  sessionFormats: z.array(z.enum(SESSION_FORMATS)),
  feePkr: z.number().nullable(),
  sessionMinutes: z.number(),
  cancellationPolicy: z.string().nullable(),
  city: z.string().nullable(),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
});

export const ownSlotSchema = z.object({
  id: z.uuid(),
  startsAt: z.string(),
  endsAt: z.string(),
  status: z.enum(['open', 'held', 'booked', 'cancelled']),
});

/** A booking request as the professional sees it. */
export const incomingRequestSchema = z.object({
  id: z.uuid(),
  status: z.enum([
    'requested',
    'confirmed',
    'declined',
    'cancelled_by_user',
    'cancelled_by_professional',
    'completed',
  ]),
  message: z.string().nullable(),
  startsAt: z.string(),
  endsAt: z.string(),
  consumer: z.object({ displayName: z.string().nullable() }),
});

// Form error messages are i18n keys under `portal.validation`.
const text = (max: number) => z.string().trim().max(max, 'tooLong');

const wholeNumber = (min: number, max: number) => (value: string) =>
  /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;

export const profileFormSchema = z.object({
  displayName: text(120).min(1, 'nameRequired'),
  title: text(120),
  bio: text(3000),
  approach: text(2000),
  specialties: z.array(z.string()).max(15, 'tooMany'),
  languages: z.array(z.string()).max(10, 'tooMany'),
  gender: z.enum(GENDERS),
  sessionFormats: z.array(z.enum(SESSION_FORMATS)),
  feePkr: z
    .string()
    .trim()
    .refine((v) => v === '' || wholeNumber(0, 1_000_000)(v), 'fee'),
  sessionMinutes: z.string().trim().refine(wholeNumber(15, 180), 'sessionMinutes'),
  cancellationPolicy: text(1000),
  city: text(80),
});

export const MAX_REPEAT_WEEKS = 12;

// Error messages are keys under `portal.availability.errors`.
export const slotFormSchema = z.object({
  date: z.string().min(1, 'dateRequired'),
  time: z.string().min(1, 'timeRequired'),
  durationMinutes: z.string(),
  weeks: z.string().refine(wholeNumber(1, MAX_REPEAT_WEEKS), 'weeks'),
});
