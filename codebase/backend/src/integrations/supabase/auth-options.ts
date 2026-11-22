// The API is stateless: neither client may store, refresh or pick up a session.
export const statelessAuthOptions = {
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
} as const;
