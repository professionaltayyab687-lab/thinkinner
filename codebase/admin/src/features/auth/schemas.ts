import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email.').pipe(z.email('Enter a valid email.')),
  password: z.string().min(1, 'Enter your password.'),
});

export type LoginValues = z.infer<typeof loginSchema>;

const ROLES = ['consumer', 'professional', 'institution_admin', 'moderator', 'platform_admin'] as const;
const LOCALES = ['en', 'ur', 'ur-Latn'] as const;

/** `GET /users/me`. Unknown roles are dropped by the API, so the enum is strict here. */
export const currentUserSchema = z.object({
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
