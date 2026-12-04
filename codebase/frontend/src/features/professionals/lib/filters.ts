import { z } from 'zod';

import { LANGUAGES, PROFESSIONAL_TYPES, SPECIALTIES } from '@/constants/professionals';

export const GENDER_PREFERENCES = ['female', 'male'] as const;
export const MAX_FEE_OPTIONS = [3000, 5000, 8000] as const;
/** The public profile lists open slots for 14 days, so longer windows are not offered. */
export const AVAILABILITY_DAY_OPTIONS = [7, 14] as const;

// A missing, empty or unknown value means "no filter", so a hand-edited URL never errors.
const filtersSchema = z.object({
  type: z.enum(PROFESSIONAL_TYPES).optional().catch(undefined),
  specialty: z.enum(SPECIALTIES).optional().catch(undefined),
  language: z.enum(LANGUAGES).optional().catch(undefined),
  gender: z.enum(GENDER_PREFERENCES).optional().catch(undefined),
  maxFee: z.coerce.number().pipe(z.literal(MAX_FEE_OPTIONS)).optional().catch(undefined),
  availableWithinDays: z.coerce
    .number()
    .pipe(z.literal(AVAILABILITY_DAY_OPTIONS))
    .optional()
    .catch(undefined),
});

export type DirectoryFilters = z.infer<typeof filtersSchema>;

export function parseDirectoryFilters(
  params: Record<string, string | string[] | undefined>,
): DirectoryFilters {
  return filtersSchema.parse(params);
}

export function hasFilters(filters: DirectoryFilters): boolean {
  return Object.values(filters).some((value) => value !== undefined);
}
