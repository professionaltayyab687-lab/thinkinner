import type { OnboardingIntent } from '../../shared/constants/onboarding-intents.js';
import type { Role } from '../../shared/constants/roles.js';
import {
  ConsentRequiredError,
  NotFoundError,
  UnprocessableError,
} from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { recordAudit } from '../audit/index.js';
import { listMissingRequiredConsents } from '../consent/index.js';
import {
  deleteAuthUserAsService,
  findUserIdByEmailAsService,
  getDisplayNamesAsService,
  getProfile,
  grantRoleAsService,
  getUserEmailAsService,
  listDeletionRequests,
  markDeletionRequested,
  saveOnboarding,
  updateProfile,
} from './users.repository.js';
import type {
  DeletionRequestWithEmail,
  Me,
  OnboardingInput,
  Profile,
  ProfileUpdate,
} from './users.types.js';

// Ownership: caller endpoints filter by ctx.userId, and RLS limits the user-scoped client to the
// caller's own profile as well (platform admins can read every profile).

async function toMe(ctx: RequestContext, profile: Profile): Promise<Me> {
  const needsConsent = await listMissingRequiredConsents(ctx);
  return {
    ...profile,
    roles: ctx.roles,
    onboardingCompleted: profile.onboardingCompletedAt !== null,
    needsConsent,
  };
}

export async function getMe(ctx: RequestContext): Promise<Me> {
  return toMe(ctx, await getProfile(ctx.db, ctx.userId));
}

export async function updateMe(ctx: RequestContext, update: ProfileUpdate): Promise<Me> {
  return toMe(ctx, await updateProfile(ctx.db, ctx.userId, update));
}

/**
 * Saves the onboarding answers. Needs the current required consents. Repeating it updates the
 * answers but keeps the first completion time.
 */
export async function completeOnboarding(ctx: RequestContext, input: OnboardingInput): Promise<Me> {
  const missing = await listMissingRequiredConsents(ctx);
  if (missing.length > 0) throw new ConsentRequiredError();

  const current = await getProfile(ctx.db, ctx.userId);
  const profile = await saveOnboarding(ctx.db, ctx.userId, {
    ...input,
    completedAt: current.onboardingCompletedAt ?? new Date().toISOString(),
  });
  return { ...profile, roles: ctx.roles, onboardingCompleted: true, needsConsent: [] };
}

/** Marks the caller's account for deletion by an admin. Asking again changes nothing. */
export async function requestDeletion(ctx: RequestContext): Promise<Me> {
  const current = await getProfile(ctx.db, ctx.userId);
  if (current.deletionRequestedAt) return toMe(ctx, current);

  const profile = await markDeletionRequested(ctx.db, ctx.userId, new Date().toISOString());
  await recordAudit({
    actorId: ctx.userId,
    action: 'user.deletion_requested',
    targetType: 'user',
    targetId: ctx.userId,
  });
  return toMe(ctx, profile);
}

export async function listDeletionRequestPage(
  ctx: RequestContext,
  page: PageRequest,
): Promise<{ items: DeletionRequestWithEmail[]; nextCursor: string | null }> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listDeletionRequests(ctx.db, { limit: page.limit, after });
  const { items, nextCursor } = toPage(rows, page.limit, (row) => ({
    at: row.deletionRequestedAt,
    id: row.userId,
  }));
  // Admins confirm a deletion by typing the account email, so the list carries it.
  const withEmail = await Promise.all(
    items.map(async (item) => ({ ...item, email: await getUserEmailAsService(item.userId) })),
  );
  return { items: withEmail, nextCursor };
}

/** Platform admin deletes an account whose owner asked for it. Audited. */
export async function deleteRequestedAccount(
  ctx: RequestContext,
  userId: string,
): Promise<{ id: string; deleted: true }> {
  if (userId === ctx.userId) {
    throw new UnprocessableError('You cannot delete your own account here');
  }
  const profile = await getProfile(ctx.db, userId);
  if (!profile.deletionRequestedAt) {
    throw new UnprocessableError('This user has not asked for their account to be deleted');
  }

  await deleteAuthUserAsService(userId);
  await recordAudit({
    actorId: ctx.userId,
    action: 'user.deleted',
    targetType: 'user',
    targetId: userId,
    metadata: { deletionRequestedAt: profile.deletionRequestedAt },
  });
  return { id: userId, deleted: true };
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

/** What the caller said they came for during onboarding (used for journey suggestions). */
export async function getOnboardingIntents(ctx: RequestContext): Promise<OnboardingIntent[]> {
  return (await getProfile(ctx.db, ctx.userId)).onboardingIntents;
}

/** Whether the caller has turned on saving private entries (reflections, thought records). */
export async function isPrivateEntriesEnabled(ctx: RequestContext): Promise<boolean> {
  return (await getProfile(ctx.db, ctx.userId)).savePrivateEntries;
}

/**
 * Grants a role to a user (system or admin work, e.g. the professional invite). The caller's
 * route must sit behind `requireRole('platform_admin')` and audit the action.
 */
export async function grantRole(
  userId: string,
  role: Role,
  grantedBy: string | null,
): Promise<void> {
  await grantRoleAsService(userId, role, grantedBy);
}

/** Account email for admin screens; null when the user or the email is missing. */
export async function getUserEmail(userId: string): Promise<string | null> {
  return getUserEmailAsService(userId);
}

/** Display names by user id, for the professional's view of booking requests. Role-guarded routes only. */
export async function getDisplayNames(userIds: string[]): Promise<Map<string, string | null>> {
  return getDisplayNamesAsService([...new Set(userIds)]);
}
