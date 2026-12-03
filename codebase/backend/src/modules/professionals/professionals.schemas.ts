import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';
import {
  GENDERS,
  PROFESSIONAL_TYPES,
  SESSION_FORMATS,
  VERIFICATION_ACTIONS,
  VERIFICATION_STATUSES,
} from './professionals.types.js';

/** Optional free text: trimmed; empty means "clear it" (null). */
function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => (v ? v : null));
}

/** Short labels (specialties, languages): trimmed, unique, case kept as typed. */
function labelList(maxItems: number) {
  return z
    .array(z.string().trim().min(1).max(60))
    .max(maxItems)
    .refine((items) => new Set(items.map((i) => i.toLowerCase())).size === items.length, {
      message: 'Each item can be listed once',
    });
}

export const idParamsSchema = z.object({ id: z.uuid() });
export type IdParams = z.infer<typeof idParamsSchema>;

// Public --------------------------------------------------------------------

export const listProfessionalsQuerySchema = z.object({
  type: z.enum(PROFESSIONAL_TYPES).optional(),
  specialty: z.string().trim().min(1).max(60).optional(),
  language: z.string().trim().min(1).max(60).optional(),
  gender: z.enum(GENDERS).optional(),
  maxFee: z.coerce.number().int().min(0).max(1_000_000).optional(),
  availableWithinDays: z.coerce.number().int().min(1).max(60).optional(),
  ...paginationQueryShape,
});
export type ListProfessionalsQuery = z.infer<typeof listProfessionalsQuerySchema>;

// Professional --------------------------------------------------------------

export const updateProfessionalProfileBodySchema = z
  .object({
    displayName: z.string().trim().min(1).max(120),
    title: optionalText(120),
    bio: optionalText(3000),
    approach: optionalText(2000),
    specialties: labelList(15),
    languages: labelList(10),
    gender: z.enum(GENDERS),
    sessionFormats: z
      .array(z.enum(SESSION_FORMATS))
      .max(SESSION_FORMATS.length)
      .refine((f) => new Set(f).size === f.length, 'Each format can be chosen once'),
    feePkr: z.number().int().min(0).max(1_000_000).nullable(),
    sessionMinutes: z.number().int().min(15).max(180),
    cancellationPolicy: optionalText(1000),
    city: optionalText(80),
  })
  .partial()
  .refine((b) => Object.keys(b).length > 0, 'Change at least one field');
export type UpdateProfessionalProfileBody = z.infer<typeof updateProfessionalProfileBodySchema>;

const MAX_RANGE_DAYS = 92;
const DAY_MS = 24 * 60 * 60 * 1000;

export const listAvailabilityQuerySchema = z
  .object({
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
  })
  .refine((q) => !q.from || !q.to || Date.parse(q.from) < Date.parse(q.to), {
    message: 'from must be before to',
    path: ['from'],
  })
  .refine(
    (q) => !q.from || !q.to || Date.parse(q.to) - Date.parse(q.from) <= MAX_RANGE_DAYS * DAY_MS,
    { message: `The range can be at most ${MAX_RANGE_DAYS} days`, path: ['to'] },
  );
export type ListAvailabilityQuery = z.infer<typeof listAvailabilityQuerySchema>;

const MIN_SLOT_MINUTES = 15;
const MAX_SLOT_MINUTES = 240;
const MAX_DAYS_AHEAD = 180;

export const createSlotBodySchema = z
  .object({
    startsAt: z.iso.datetime({ offset: true }),
    endsAt: z.iso.datetime({ offset: true }),
  })
  .refine((b) => Date.parse(b.startsAt) > Date.now(), {
    message: 'The slot must start in the future',
    path: ['startsAt'],
  })
  .refine((b) => Date.parse(b.startsAt) < Date.now() + MAX_DAYS_AHEAD * DAY_MS, {
    message: `Slots can be added up to ${MAX_DAYS_AHEAD} days ahead`,
    path: ['startsAt'],
  })
  .refine(
    (b) => {
      const minutes = (Date.parse(b.endsAt) - Date.parse(b.startsAt)) / 60_000;
      return minutes >= MIN_SLOT_MINUTES && minutes <= MAX_SLOT_MINUTES;
    },
    {
      message: `A slot lasts ${MIN_SLOT_MINUTES} to ${MAX_SLOT_MINUTES} minutes`,
      path: ['endsAt'],
    },
  );
export type CreateSlotBody = z.infer<typeof createSlotBodySchema>;

// Admin ---------------------------------------------------------------------

export const inviteProfessionalBodySchema = z.object({
  email: z.email().trim().toLowerCase().max(254),
  displayName: z.string().trim().min(1).max(120),
  professionalType: z.enum(PROFESSIONAL_TYPES),
});
export type InviteProfessionalBody = z.infer<typeof inviteProfessionalBodySchema>;

export const adminListProfessionalsQuerySchema = z.object({
  status: z.enum(VERIFICATION_STATUSES).optional(),
  ...paginationQueryShape,
});
export type AdminListProfessionalsQuery = z.infer<typeof adminListProfessionalsQuerySchema>;

export const verificationActionParamsSchema = z.object({
  id: z.uuid(),
  action: z.enum(VERIFICATION_ACTIONS),
});
export type VerificationActionParams = z.infer<typeof verificationActionParamsSchema>;

/** Internal notes stay in `credential_reviews` (admin-only); never shown to the professional. */
export const verificationActionBodySchema = z
  .object({ notes: optionalText(2000).optional() })
  .default({});
export type VerificationActionBody = z.infer<typeof verificationActionBodySchema>;
