import { z } from 'zod';

import { ONBOARDING_INTENTS, PROFILE_LOCALES } from '@/constants/profile';

// Error messages are i18n keys under `auth.validation`.
const email = z.string().trim().min(1, 'emailRequired').pipe(z.email('emailInvalid'));

// Supabase stores bcrypt hashes, which use at most 72 bytes.
export const PASSWORD_MIN_LENGTH = 8;
const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, 'passwordTooShort')
  .max(72, 'passwordTooLong');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'passwordRequired'),
});

export const registerSchema = z.object({ email, password });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string().min(1, 'confirmPasswordRequired') })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwordsDoNotMatch',
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

const ROLES = ['consumer', 'professional', 'institution_admin', 'moderator', 'platform_admin'] as const;

/** `GET /users/me`. Unknown roles are dropped by the API, so the enum is strict here. */
export const currentUserSchema = z.object({
  id: z.uuid(),
  displayName: z.string().nullable(),
  preferredLocale: z.enum(PROFILE_LOCALES),
  savePrivateEntries: z.boolean(),
  onboardingIntents: z.array(z.enum(ONBOARDING_INTENTS)),
  onboardingCompletedAt: z.string().nullable(),
  onboardingCompleted: z.boolean(),
  deletionRequestedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  roles: z.array(z.enum(ROLES)),
  /** Required consent keys still to accept (latest version). Strings, so a new key never breaks parsing. */
  needsConsent: z.array(z.string()),
});
