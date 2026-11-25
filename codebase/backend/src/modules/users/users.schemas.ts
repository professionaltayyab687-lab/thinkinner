import { z } from 'zod';
import { LOCALES } from '../../shared/constants/locales.js';
import { ROLES } from '../../shared/constants/roles.js';

export const updateMeBodySchema = z
  .object({
    // null clears the name; limits match the `profiles.display_name` check.
    displayName: z.string().trim().min(1).max(80).nullable().optional(),
    preferredLocale: z.enum(LOCALES).optional(),
    savePrivateEntries: z.boolean().optional(),
  })
  .refine((body) => Object.values(body).some((value) => value !== undefined), {
    message: 'Send at least one field to update',
  });

export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;

/** Response DTO of `GET /users/me` and `PATCH /users/me`. */
export const meDtoSchema = z.object({
  id: z.uuid(),
  displayName: z.string().nullable(),
  preferredLocale: z.enum(LOCALES),
  savePrivateEntries: z.boolean(),
  onboardingCompletedAt: z.string().nullable(),
  deletionRequestedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  roles: z.array(z.enum(ROLES)),
});

export type MeDto = z.infer<typeof meDtoSchema>;
