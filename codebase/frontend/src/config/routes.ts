/** Where signed-in users land when no (safe) `next` is given. */
export const DEFAULT_SIGNED_IN_PATH = '/home';

export const LOGIN_PATH = '/login';

export const ONBOARDING_PATH = '/onboarding';

/** Public urgent help page (no login). The page itself comes with T3.5. */
export const URGENT_HELP_PATH = '/urgent-help';

/** Public privacy notice. `consent_versions.document_path` values (`/legal/*`) redirect to these pages (next.config). */
export const PRIVACY_PATH = '/privacy';

export const TERMS_PATH = '/terms';

export const ABOUT_PATH = '/about';

export const REGISTER_PATH = '/register';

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

type RedirectInput = {
  signedIn: boolean;
  pathname: string;
  search: string;
  /** Raw `next` query value, if any. */
  nextParam: string | null;
};

/**
 * Decides the proxy redirect: signed-out users on protected paths go to login (keeping where they
 * were going in `next`); signed-in users on signed-out-only pages go to `next` or the default.
 * Returns the target path with query, or `null` to let the request through.
 */
export function decideAuthRedirect({ signedIn, pathname, search, nextParam }: RedirectInput): string | null {
  if (!signedIn && isProtectedPath(pathname)) {
    const params = new URLSearchParams({ next: `${pathname}${search}` });
    return `${LOGIN_PATH}?${params.toString()}`;
  }
  if (signedIn && isSignedOutOnlyPath(pathname)) {
    return safeNextPath(nextParam ?? DEFAULT_SIGNED_IN_PATH);
  }
  return null;
}
