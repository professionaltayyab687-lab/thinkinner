import { z } from 'zod';

export const VERIFICATION_STATUSES = [
  'invited',
  'pending',
  'verified',
  'rejected',
  'suspended',
] as const;

export const PROFESSIONAL_TYPES = ['clinical_psychologist', 'counsellor', 'psychiatrist'] as const;

/** One row of `GET /admin/professionals`. */
export const adminProfessionalSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  displayName: z.string(),
  title: z.string().nullable(),
  professionalType: z.enum(PROFESSIONAL_TYPES),
  specialties: z.array(z.string()),
  languages: z.array(z.string()),
  gender: z.enum(['female', 'male', 'unspecified']),
  sessionFormats: z.array(z.enum(['online', 'in_person'])),
  feePkr: z.number().nullable(),
  sessionMinutes: z.number(),
  city: z.string().nullable(),
  isDemo: z.boolean(),
  bio: z.string().nullable(),
  approach: z.string().nullable(),
  cancellationPolicy: z.string().nullable(),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  verifiedAt: z.string().nullable(),
  verifiedBy: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/** `GET /admin/professionals/:id`. */
export const adminProfessionalDetailSchema = adminProfessionalSchema.extend({
  reviews: z.array(
    z.object({
      id: z.uuid(),
      reviewerId: z.uuid().nullable(),
      decision: z.enum(VERIFICATION_STATUSES),
      notes: z.string().nullable(),
      createdAt: z.string(),
    }),
  ),
});

export const pendingCountSchema = z.object({ count: z.number().int().min(0) });

export const inviteFormSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email('Enter a valid email address')),
  displayName: z.string().trim().min(1, 'Enter a name').max(120, 'Use at most 120 characters'),
  professionalType: z.enum(PROFESSIONAL_TYPES, 'Choose a type'),
});

export const NOTES_MAX_LENGTH = 2000;
