import type { UserScopedClient } from '../../integrations/supabase/index.js';
import type { Role } from '../constants/roles.js';

/** Verified caller, set by the `authenticate` middleware. */
export type AuthContext = {
  userId: string;
  roles: Role[];
  /** Raw access token; never log it or send it anywhere except Supabase. */
  accessToken: string;
};

/** What services receive instead of `req`. */
export type RequestContext = {
  userId: string;
  roles: Role[];
  db: UserScopedClient;
};
