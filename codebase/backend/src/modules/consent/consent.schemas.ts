import { z } from 'zod';
import { CONSENT_KEYS } from './consent.types.js';

export const recordConsentBodySchema = z.object({
  key: z.enum(CONSENT_KEYS),
  version: z.number().int().positive(),
  granted: z.boolean(),
});

export type RecordConsentBody = z.infer<typeof recordConsentBodySchema>;

export const consentVersionDtoSchema = z.object({
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  title: z.string(),
  summary: z.string(),
  documentPath: z.string(),
  required: z.boolean(),
  publishedAt: z.string(),
});

export const consentRecordDtoSchema = z.object({
  id: z.uuid(),
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  granted: z.boolean(),
  createdAt: z.string(),
});

export const consentStateDtoSchema = z.object({
  key: z.enum(CONSENT_KEYS),
  required: z.boolean(),
  latestVersion: z.number().int(),
  recordedVersion: z.number().int().nullable(),
  granted: z.boolean(),
  recordedAt: z.string().nullable(),
  isCurrent: z.boolean(),
});

/** Response of `GET /me/consents`. */
export const consentOverviewDtoSchema = z.object({
  current: z.array(consentStateDtoSchema),
  history: z.array(consentRecordDtoSchema),
});

export type ConsentVersionDto = z.infer<typeof consentVersionDtoSchema>;
export type ConsentRecordDto = z.infer<typeof consentRecordDtoSchema>;
export type ConsentOverviewDto = z.infer<typeof consentOverviewDtoSchema>;
