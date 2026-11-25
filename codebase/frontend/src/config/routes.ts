/** Where signed-in users land when no (safe) `next` is given. */
export const DEFAULT_SIGNED_IN_PATH = '/home';

export const LOGIN_PATH = '/login';

/** First path segments that need a signed-in user: `(consumer)` routes and the professional portal. */
const PROTECTED_SEGMENTS = new Set([
  'onboarding',
  'home',
  'learn',
  'tools',
  'check-in',
  'journey',
  'professionals',
  'bookings',
  'settings',
  'professional',
]);

/** Auth pages a signed-in user is sent away from. `/reset-password` and `/auth/callback` stay open. */
const SIGNED_OUT_ONLY_PATHS = new Set(['/login', '/register', '/forgot-password']);

function firstSegment(pathname: string): string {
  return pathname.split('/')[1] ?? '';
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_SEGMENTS.has(firstSegment(pathname));
}

export function isSignedOutOnlyPath(pathname: string): boolean {
  return SIGNED_OUT_ONLY_PATHS.has(pathname.replace(/\/+$/, '') || '/');
}

/**
 * Returns `next` if it is a same-site path, otherwise the default.
 * Rejects absolute and protocol-relative URLs (`//evil.example`, `/\evil.example`) to prevent open redirects.
 */
export function safeNextPath(next: unknown): string {
  if (typeof next !== 'string') return DEFAULT_SIGNED_IN_PATH;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return DEFAULT_SIGNED_IN_PATH;
  }
  return next;
}
