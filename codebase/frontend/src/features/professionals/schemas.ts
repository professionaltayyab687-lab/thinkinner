import { z } from 'zod';

import { GENDERS, PROFESSIONAL_TYPES, SESSION_FORMATS } from '@/constants/professionals';

const summaryShape = {
  id: z.uuid(),
  displayName: z.string(),
  title: z.string().nullable(),
  professionalType: z.enum(PROFESSIONAL_TYPES),
  specialties: z.array(z.string()),
  languages: z.array(z.string()),
  gender: z.enum(GENDERS),
  sessionFormats: z.array(z.enum(SESSION_FORMATS)),
  feePkr: z.number().nullable(),
  sessionMinutes: z.number(),
  city: z.string().nullable(),
  isDemo: z.boolean(),
};

/** One card of `GET /professionals`. */
export const professionalListItemSchema = z.object({
  ...summaryShape,
  nextAvailableAt: z.string().nullable(),
});

export const slotSchema = z.object({ id: z.uuid(), startsAt: z.string(), endsAt: z.string() });

/** `GET /professionals/:id`. */
export const professionalDetailSchema = z.object({
  ...summaryShape,
  bio: z.string().nullable(),
  approach: z.string().nullable(),
  cancellationPolicy: z.string().nullable(),
  slots: z.array(slotSchema),
});
