import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import type { Database } from '../../shared/types/database.js';
import { statelessAuthOptions } from './auth-options.js';

/**
 * Shared client used only to verify access tokens (`auth.getClaims`). One instance, so the
 * project's signing keys (JWKS) are cached between requests. Never use it for data access.
 */
export const verifierClient: SupabaseClient<Database> = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_PUBLISHABLE_KEY,
  { auth: statelessAuthOptions },
);
