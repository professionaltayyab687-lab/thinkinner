import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import type { Database } from '../../shared/types/database.js';
import { statelessAuthOptions } from './auth-options.js';

export type UserScopedClient = SupabaseClient<Database>;

/**
 * Client acting as the caller, so RLS applies. Create one per request; never cache or share it
 * between requests. This is the default for everything done on behalf of a user.
 */
export function createUserClient(accessToken: string): UserScopedClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: statelessAuthOptions,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
