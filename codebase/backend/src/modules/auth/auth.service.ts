import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { z } from 'zod';
import { createUserClient, verifierClient } from '../../integrations/supabase/index.js';
import { ServiceUnavailableError, UnauthenticatedError } from '../../shared/errors/app-error.js';
import type { AuthContext, RequestContext } from '../../shared/types/request-context.js';
import { listOwnRoles } from './auth.repository.js';

// Only signed-in users carry `role: authenticated` and a user id in `sub`.
const claimsSchema = z.object({
  sub: z.uuid(),
  role: z.literal('authenticated'),
});

type VerifiedCaller = { auth: AuthContext; db: RequestContext['db'] };

/**
 * Verifies the access token with Supabase (`getClaims` checks the signature against the project's
 * signing keys and the expiry) and loads the caller's roles from `user_roles`.
 */
export async function verifyAccessToken(accessToken: string): Promise<VerifiedCaller> {
  const { data, error } = await verifierClient.auth.getClaims(accessToken);

  if (error) {
    if (isAuthRetryableFetchError(error)) {
      throw new ServiceUnavailableError('Sign-in could not be checked. Try again later', error);
    }
    throw new UnauthenticatedError();
  }

  const claims = claimsSchema.safeParse(data?.claims);
  if (!claims.success) throw new UnauthenticatedError();

  const userId = claims.data.sub;
  const db = createUserClient(accessToken);
  const roles = await listOwnRoles(db, userId);

  return { auth: { userId, roles, accessToken }, db };
}
