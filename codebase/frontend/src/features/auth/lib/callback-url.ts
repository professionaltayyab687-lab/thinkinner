/** Browser only: absolute `/auth/callback` URL used in Supabase email links. */
export function callbackUrl(next: string): string {
  const url = new URL('/auth/callback', window.location.origin);
  url.searchParams.set('next', next);
  return url.toString();
}
