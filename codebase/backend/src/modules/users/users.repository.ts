import { z } from 'zod';
import { serviceClient, type UserScopedClient } from '../../integrations/supabase/index.js';
import { ONBOARDING_INTENTS } from '../../shared/constants/onboarding-intents.js';
import type { Role } from '../../shared/constants/roles.js';
import { InternalError, NotFoundError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { Database } from '../../shared/types/database.js';
import type { DeletionRequest, OnboardingInput, Profile, ProfileUpdate } from './users.types.js';

type ProfileUpdateRow = Database['public']['Tables']['profiles']['Update'];

const PROFILE_COLUMNS =
  'id, display_name, save_private_entries, onboarding_intents, onboarding_completed_at, deletion_requested_at, created_at, updated_at';

const profileRowSchema = z.object({
  id: z.string(),
  display_name: z.string().nullable(),
  save_private_entries: z.boolean(),
  onboarding_intents: z.array(z.enum(ONBOARDING_INTENTS)),
  onboarding_completed_at: z.string().nullable(),
  deletion_requested_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

function toProfile(row: unknown): Profile {
  const r = profileRowSchema.parse(row);
  return {
    id: r.id,
    displayName: r.display_name,
    savePrivateEntries: r.save_private_entries,
    onboardingIntents: r.onboarding_intents,
    onboardingCompletedAt: r.onboarding_completed_at,
    deletionRequestedAt: r.deletion_requested_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

const deletionRequestRowSchema = z.object({
  id: z.string(),
  display_name: z.string().nullable(),
  deletion_requested_at: z.string(),
  created_at: z.string(),
});

function toDeletionRequest(row: unknown): DeletionRequest {
  const r = deletionRequestRowSchema.parse(row);
  return {
    userId: r.id,
    displayName: r.display_name,
    deletionRequestedAt: r.deletion_requested_at,
    createdAt: r.created_at,
  };
}

/** RLS shows the caller's own profile, and every profile to platform admins. */
export async function getProfile(db: UserScopedClient, userId: string): Promise<Profile> {
  const { data, error } = await db
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .single();
  if (error) throw toAppError(error);
  return toProfile(data);
}

async function writeProfile(
  db: UserScopedClient,
  userId: string,
  row: ProfileUpdateRow,
): Promise<Profile> {
  const { data, error } = await db
    .from('profiles')
    .update(row)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toProfile(data);
}

export async function updateProfile(
  db: UserScopedClient,
  userId: string,
  update: ProfileUpdate,
): Promise<Profile> {
  // Only the listed fields are mapped; anything else never reaches the database.
  const row: ProfileUpdateRow = {};
  if (update.displayName !== undefined) row.display_name = update.displayName;
  return writeProfile(db, userId, row);
}

export async function saveOnboarding(
  db: UserScopedClient,
  userId: string,
  input: OnboardingInput & { completedAt: string },
): Promise<Profile> {
  return writeProfile(db, userId, {
    onboarding_intents: input.intents,
    onboarding_completed_at: input.completedAt,
  });
}

export async function markDeletionRequested(
  db: UserScopedClient,
  userId: string,
  requestedAt: string,
): Promise<Profile> {
  return writeProfile(db, userId, { deletion_requested_at: requestedAt });
}

/** Oldest request first. RLS (`profiles_select_platform_admin`) limits this to platform admins. */
export async function listDeletionRequests(
  db: UserScopedClient,
  page: { limit: number; after: CursorPosition | null },
): Promise<DeletionRequest[]> {
  let query = db
    .from('profiles')
    .select('id, display_name, deletion_requested_at, created_at')
    .not('deletion_requested_at', 'is', null);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(
      `deletion_requested_at.gt."${at}",and(deletion_requested_at.eq."${at}",id.gt.${id})`,
    );
  }

  const { data, error } = await query
    .order('deletion_requested_at', { ascending: true })
    .order('id', { ascending: true })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toDeletionRequest);
}

/** Deletes the auth user; profile, roles and consent records cascade. */
export async function deleteAuthUserAsService(userId: string): Promise<void> {
  // RLS bypass: deleting an auth user needs the admin API and the secret key.
  const { error } = await serviceClient.auth.admin.deleteUser(userId);
  if (error) {
    if (error.status === 404) throw new NotFoundError();
    throw new InternalError(error);
  }
}

/** Email of an auth user, or null when the user or the email is missing. */
export async function getUserEmailAsService(userId: string): Promise<string | null> {
  // RLS bypass: auth.users is only readable through the admin API, which needs the secret key.
  const { data, error } = await serviceClient.auth.admin.getUserById(userId);
  if (error) {
    if (error.status === 404) return null;
    throw new InternalError(error);
  }
  return data.user.email ?? null;
}

const USERS_PAGE_SIZE = 1000;

/** Finds an auth user by email (case-insensitive). Returns null when none matches. */
export async function findUserIdByEmailAsService(email: string): Promise<string | null> {
  // RLS bypass: auth.users is only readable through the admin API, which needs the secret key.
  const wanted = email.toLowerCase();
  for (let page = 1; ; page += 1) {
    const { data, error } = await serviceClient.auth.admin.listUsers({
      page,
      perPage: USERS_PAGE_SIZE,
    });
    if (error) throw new InternalError(error);

    const match = data.users.find((user) => user.email?.toLowerCase() === wanted);
    if (match) return match.id;
    if (data.users.length < USERS_PAGE_SIZE) return null;
  }
}

/** Grants a role; granting one the user already holds changes nothing. */
export async function grantRoleAsService(
  userId: string,
  role: Role,
  grantedBy: string | null,
): Promise<void> {
  // RLS bypass: users cannot write user_roles; role changes are admin or system work.
  const { error } = await serviceClient
    .from('user_roles')
    .upsert(
      { user_id: userId, role, granted_by: grantedBy },
      { onConflict: 'user_id,role', ignoreDuplicates: true },
    );
  if (error) throw toAppError(error);
}

/**
 * Display names of the given users (null when not set). Used to show a consumer's name to the
 * professional on their booking request; nothing else from the profile is read.
 */
export async function getDisplayNamesAsService(
  userIds: string[],
): Promise<Map<string, string | null>> {
  if (userIds.length === 0) return new Map();
  // RLS bypass: profiles are owner-only; the professional on a booking may see the name only.
  const { data, error } = await serviceClient
    .from('profiles')
    .select('id, display_name')
    .in('id', userIds);
  if (error) throw toAppError(error);
  const rows = z.array(z.object({ id: z.string(), display_name: z.string().nullable() })).parse(data);
  return new Map(rows.map((r) => [r.id, r.display_name]));
}
