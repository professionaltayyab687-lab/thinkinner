import type { Role } from '../../shared/constants/roles.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import {
  findUserIdByEmailAsService,
  getProfile,
  grantRoleAsService,
  updateProfile,
} from './users.repository.js';
import type { Me, ProfileUpdate } from './users.types.js';

// Ownership: every query is filtered by ctx.userId, and RLS limits the user-scoped client to the
// caller's own profile as well.

export async function getMe(ctx: RequestContext): Promise<Me> {
  const profile = await getProfile(ctx.db, ctx.userId);
  return { ...profile, roles: ctx.roles };
}

export async function updateMe(ctx: RequestContext, update: ProfileUpdate): Promise<Me> {
  const profile = await updateProfile(ctx.db, ctx.userId, update);
  return { ...profile, roles: ctx.roles };
}

/**
 * System work for `scripts/grant-role.ts` (bootstrapping the first platform admin). Not exposed
 * over HTTP; an admin endpoint must sit behind `requireRole('platform_admin')` and be audited.
 */
export async function grantRoleByEmail(
  email: string,
  role: Role,
  grantedBy: string | null = null,
): Promise<{ userId: string }> {
  const userId = await findUserIdByEmailAsService(email);
  if (!userId) throw new NotFoundError('No user with this email');
  await grantRoleAsService(userId, role, grantedBy);
  return { userId };
}
