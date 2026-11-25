const AUTH_PATHS = ['/login', '/access-denied'];

/** Accepts only same-site paths (`/x`), never `//host` or `/\host`, so login cannot redirect off-site. */
export function safeNextPath(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback;
  }
  if (AUTH_PATHS.some((path) => value === path || value.startsWith(`${path}?`))) return fallback;
  return value;
}
