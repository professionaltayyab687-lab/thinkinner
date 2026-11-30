import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import type { Database } from '../../shared/types/database.js';
import { statelessAuthOptions } from './auth-options.js';

/**
 * Shared client without a user, for public catalogue reads (published lessons, exercises).
 * RLS applies as `anon`, so it can only see what is public. Never use it for user data.
 */
export const anonClient: SupabaseClient<Database> = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_PUBLISHABLE_KEY,
  { auth: statelessAuthOptions },
);
