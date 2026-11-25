import { apiFetch, type ApiFetchOptions } from '@/lib/api/api-fetch';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Server only (reads cookies): the current access token, or null when signed out.
 * The session is not re-verified here; the API verifies every token it receives.
 */
export async function getServerAccessToken(): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Server only: `apiFetch` with the token from the Supabase cookies. Not exported from `lib/api/index.ts`. */
export async function serverApiFetch<T>(
  path: string,
  options: Omit<ApiFetchOptions<T>, 'token'> = {},
): Promise<T> {
  return apiFetch(path, { ...options, token: await getServerAccessToken() });
}
