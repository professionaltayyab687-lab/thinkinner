import { z } from 'zod';

export const CONSENT_KEYS = ['terms', 'privacy', 'private_entries_storage'] as const;

/** One item of `GET /consent/versions` (latest published version per key). */
export const consentVersionSchema = z.object({
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  title: z.string(),
  summary: z.string(),
  documentPath: z.string(),
  required: z.boolean(),
  publishedAt: z.string(),
});

export const consentVersionsSchema = z.array(consentVersionSchema);

/** `POST /me/consents` response. */
export const consentRecordSchema = z.object({
  id: z.uuid(),
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  granted: z.boolean(),
  createdAt: z.string(),
});

/** Privacy step: one checkbox per consent key. Error messages are keys under `onboarding.privacy.errors`. */
export function privacyFormSchema(requiredKeys: readonly string[]) {
  return z
    .object({
      terms: z.boolean(),
      privacy: z.boolean(),
      private_entries_storage: z.boolean(),
    })
    .superRefine((values, ctx) => {
      for (const key of CONSENT_KEYS) {
        if (requiredKeys.includes(key) && !values[key]) {
          ctx.addIssue({ code: 'custom', path: [key], message: 'required' });
        }
      }
    });
}
