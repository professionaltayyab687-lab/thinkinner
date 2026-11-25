import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

import { env } from '@/config/env';

let client: SupabaseClient | null = null;

/** Browser Supabase client (session in cookies). Auth only, never table queries. */
export function getSupabaseBrowserClient(): SupabaseClient {
  client ??= createBrowserClient(env.supabaseUrl, env.supabasePublishableKey);
  return client;
}
