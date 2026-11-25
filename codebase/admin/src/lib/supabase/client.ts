import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env } from '@/config/env';
import { setBrowserTokenProvider } from '@/lib/api';

/** Supabase client with the session kept in the browser. Auth only, never table queries. */
export const supabase: SupabaseClient = createClient(env.supabaseUrl, env.supabasePublishableKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

// The API client attaches the current access token (supabase-js refreshes it when needed).
setBrowserTokenProvider(async () => {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
});
