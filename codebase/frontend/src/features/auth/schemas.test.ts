import { describe, expect, it } from 'vitest';

import { loginSchema, registerSchema, resetPasswordSchema } from '@/features/auth/schemas';

/** Error message keys (i18n keys under `auth.validation`) per field. */
function errorKeys(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  const keys: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    const field = String(issue.path[0]);
    keys[field] ??= issue.message;
  }
  return keys;
}

describe('loginSchema', () => {
  it('accepts an email and any non-empty password, trimming the email', () => {
    const result = loginSchema.safeParse({ email: '  user@example.com ', password: 'x' });

    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('user@example.com');
  });

  it('requires both fields', () => {
    const result = loginSchema.safeParse({ email: '   ', password: '' });

    expect(result.success).toBe(false);
    expect(errorKeys(result)).toEqual({ email: 'emailRequired', password: 'passwordRequired' });
  });

  it('rejects an invalid email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret' });

    expect(errorKeys(result)).toEqual({ email: 'emailInvalid' });
  });
});

describe('registerSchema', () => {
  it('enforces the password length limits', () => {
    expect(errorKeys(registerSchema.safeParse({ email: 'a@b.co', password: '1234567' }))).toEqual({
      password: 'passwordTooShort',
    });
    expect(
      errorKeys(registerSchema.safeParse({ email: 'a@b.co', password: 'a'.repeat(73) })),
    ).toEqual({ password: 'passwordTooLong' });
    expect(registerSchema.safeParse({ email: 'a@b.co', password: '12345678' }).success).toBe(true);
  });
});

describe('resetPasswordSchema', () => {
  it('requires matching passwords', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'long-enough',
      confirmPassword: 'different',
    });

    expect(errorKeys(result)).toEqual({ confirmPassword: 'passwordsDoNotMatch' });
  });
});
