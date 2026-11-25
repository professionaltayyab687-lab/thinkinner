import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

import { toAuthErrorKey } from '@/features/auth/lib/auth-error';

describe('toAuthErrorKey', () => {
  it('gives the same key for a wrong password and an unknown email', () => {
    expect(toAuthErrorKey(new AuthApiError('Invalid', 400, 'invalid_credentials'))).toBe(
      'invalidCredentials',
    );
    expect(toAuthErrorKey(new AuthApiError('Not found', 400, 'user_not_found'))).toBe(
      'invalidCredentials',
    );
  });

  it('maps known codes', () => {
    expect(toAuthErrorKey(new AuthApiError('x', 400, 'email_not_confirmed'))).toBe(
      'emailNotConfirmed',
    );
    expect(toAuthErrorKey(new AuthApiError('x', 422, 'weak_password'))).toBe('weakPassword');
    expect(toAuthErrorKey(new AuthApiError('x', 403, 'otp_expired'))).toBe('linkExpired');
  });

  it('treats 429 and rate-limit codes as too many attempts', () => {
    expect(toAuthErrorKey(new AuthApiError('x', 429, undefined))).toBe('tooManyAttempts');
    expect(toAuthErrorKey(new AuthApiError('x', 400, 'over_email_send_rate_limit'))).toBe(
      'tooManyAttempts',
    );
  });

  it('maps network failures and unknown codes', () => {
    expect(toAuthErrorKey(new AuthRetryableFetchError('offline', 0))).toBe('network');
    expect(toAuthErrorKey(new AuthApiError('x', 400, 'something_new'))).toBe('generic');
  });
});
