// The service client uses the secret key and BYPASSES RLS. It is allowed only:
//   - inside repository functions whose name ends with `AsService`, each with a one-line comment
//     saying why the RLS bypass is needed, and
//   - behind `requireRole`, for admin or system work.
// For anything done on behalf of a user, use `createUserClient` instead.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import type { Database } from '../../shared/types/database.js';
import { statelessAuthOptions } from './auth-options.js';

export const serviceClient: SupabaseClient<Database> = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_SECRET_KEY,
  { auth: statelessAuthOptions },
);
