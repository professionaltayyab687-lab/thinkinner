import { z } from 'zod';
import { LOCALES } from '../../shared/constants/locales.js';
import { ONBOARDING_INTENTS } from '../../shared/constants/onboarding-intents.js';
import { ROLES } from '../../shared/constants/roles.js';
import { paginationQueryShape } from '../../shared/validation/pagination.js';

export const updateMeBodySchema = z
  .object({
    // null clears the name; limits match the `profiles.display_name` check.
    displayName: z.string().trim().min(1).max(80).nullable().optional(),
    preferredLocale: z.enum(LOCALES).optional(),
  })
  .refine((body) => Object.values(body).some((value) => value !== undefined), {
    message: 'Send at least one field to update',
  });

export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;

export const onboardingBodySchema = z.object({
  // Empty is allowed (the user skipped the question); duplicates are dropped.
  intents: z
    .array(z.enum(ONBOARDING_INTENTS))
    .max(ONBOARDING_INTENTS.length * 2)
    .transform((intents) => [...new Set(intents)]),
  preferredLocale: z.enum(LOCALES),
});

export type OnboardingBody = z.infer<typeof onboardingBodySchema>;

export const listDeletionRequestsQuerySchema = z.object(paginationQueryShape);

export type ListDeletionRequestsQuery = z.infer<typeof listDeletionRequestsQuerySchema>;

export const userIdParamsSchema = z.object({ id: z.uuid() });

export type UserIdParams = z.infer<typeof userIdParamsSchema>;

/** Response DTO of `GET /users/me` and every endpoint that changes the caller's profile. */
export const meDtoSchema = z.object({
  id: z.uuid(),
  displayName: z.string().nullable(),
  preferredLocale: z.enum(LOCALES),
  savePrivateEntries: z.boolean(),
  onboardingIntents: z.array(z.enum(ONBOARDING_INTENTS)),
  onboardingCompletedAt: z.string().nullable(),
  onboardingCompleted: z.boolean(),
  deletionRequestedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  roles: z.array(z.enum(ROLES)),
  needsConsent: z.array(z.string()),
});

export type MeDto = z.infer<typeof meDtoSchema>;

export const deletionRequestDtoSchema = z.object({
  userId: z.uuid(),
  displayName: z.string().nullable(),
  email: z.string().nullable(),
  deletionRequestedAt: z.string(),
  createdAt: z.string(),
});

export type DeletionRequestDto = z.infer<typeof deletionRequestDtoSchema>;

export const deletedUserDtoSchema = z.object({ id: z.uuid(), deleted: z.literal(true) });

export type DeletedUserDto = z.infer<typeof deletedUserDtoSchema>;
