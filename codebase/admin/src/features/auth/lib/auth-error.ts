import { isAuthApiError, isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js';

/**
 * Maps a Supabase sign-in error to a message. Never distinguishes "no such email"
 * from "wrong password", so the page cannot reveal whether an account exists.
 */
export function authErrorMessage(error: AuthError): string {
  if (isAuthRetryableFetchError(error)) {
    return 'Could not reach the server. Check your connection and try again.';
  }
  if (error.status === 429) return 'Too many attempts. Wait a few minutes and try again.';
  if (isAuthApiError(error)) {
    if (error.code === 'invalid_credentials' || error.code === 'user_not_found') {
      return 'Email or password is incorrect.';
    }
    if (error.code === 'email_not_confirmed') return 'Confirm your email address before signing in.';
  }
  return 'Sign-in failed. Try again.';
}
