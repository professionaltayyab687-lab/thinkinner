import { z } from 'zod';

import { CONSENT_KEYS } from '@/features/onboarding';

/** Current state of one consent key (`GET /me/consents` → `current`). */
export const consentStateSchema = z.object({
  key: z.enum(CONSENT_KEYS),
  required: z.boolean(),
  latestVersion: z.number().int(),
  recordedVersion: z.number().int().nullable(),
  granted: z.boolean(),
  recordedAt: z.string().nullable(),
  isCurrent: z.boolean(),
});

/** One entry of the append-only consent history, newest first. */
export const consentHistoryItemSchema = z.object({
  id: z.uuid(),
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  granted: z.boolean(),
  createdAt: z.string(),
});

/** `GET /me/consents`. */
export const consentOverviewSchema = z.object({
  current: z.array(consentStateSchema),
  history: z.array(consentHistoryItemSchema),
});

/** Profile form. Error messages are keys under `settings.profile.errors`. Empty clears the name. */
export const profileFormSchema = z.object({
  displayName: z.string().trim().max(80, 'tooLong'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
