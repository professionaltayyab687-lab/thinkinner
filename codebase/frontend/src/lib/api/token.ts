/** Returns the current access token, or null when signed out. */
export type TokenProvider = () => Promise<string | null>;

let browserTokenProvider: TokenProvider | null = null;

/**
 * Registers how the browser gets the access token (set up in M1 from the Supabase browser client).
 * Browser only: on the server a module-level provider would be shared across requests,
 * so server code passes `token` to `apiFetch` explicitly instead.
 */
export function setBrowserTokenProvider(provider: TokenProvider | null): void {
  if (typeof window === 'undefined') {
    throw new Error('setBrowserTokenProvider must only be called in the browser');
  }
  browserTokenProvider = provider;
}

export async function resolveToken(explicit: string | null | undefined): Promise<string | null> {
  if (explicit !== undefined) return explicit;
  if (typeof window === 'undefined' || browserTokenProvider === null) return null;
  return browserTokenProvider();
}
