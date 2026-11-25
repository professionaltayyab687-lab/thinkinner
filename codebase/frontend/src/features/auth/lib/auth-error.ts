import { isAuthApiError, isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js';

/** i18n keys under `auth.errors`. */
export type AuthErrorKey =
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'weakPassword'
  | 'samePassword'
  | 'linkExpired'
  | 'tooManyAttempts'
  | 'network'
  | 'generic';

/**
 * Maps a Supabase auth error to a generic message key. Never distinguishes
 * "no such email" from "wrong password", so the UI cannot reveal whether an account exists.
 */
export function toAuthErrorKey(error: AuthError): AuthErrorKey {
  if (isAuthRetryableFetchError(error)) return 'network';
  if (error.status === 429) return 'tooManyAttempts';
  if (!isAuthApiError(error)) return 'generic';

  switch (error.code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return 'invalidCredentials';
    case 'email_not_confirmed':
      return 'emailNotConfirmed';
    case 'weak_password':
      return 'weakPassword';
    case 'same_password':
      return 'samePassword';
    case 'session_not_found':
    case 'session_expired':
    case 'otp_expired':
      return 'linkExpired';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'tooManyAttempts';
    default:
      return 'generic';
  }
}
