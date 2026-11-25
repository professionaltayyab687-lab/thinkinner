import type { UserScopedClient } from '../../integrations/supabase/index.js';
import type { AuthContext } from './request-context.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by `authenticate` (or `optionalAuth` when a token is sent). */
      auth?: AuthContext;
      /** User-scoped Supabase client (RLS applies), set together with `auth`. */
      db?: UserScopedClient;
    }
  }
}

export {};
