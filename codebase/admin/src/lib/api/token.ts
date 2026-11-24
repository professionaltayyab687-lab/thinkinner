/** Returns the current access token, or null when signed out. */
export type TokenProvider = () => Promise<string | null>;

let tokenProvider: TokenProvider | null = null;

/** Registers how the client gets the access token (set up in M1 from the Supabase auth client). */
export function setBrowserTokenProvider(provider: TokenProvider | null): void {
  tokenProvider = provider;
}

export async function resolveToken(explicit: string | null | undefined): Promise<string | null> {
  if (explicit !== undefined) return explicit;
  return tokenProvider === null ? null : tokenProvider();
}
