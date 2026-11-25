import { z } from 'zod';
import { serviceClient, type UserScopedClient } from '../../integrations/supabase/index.js';
import { LOCALES } from '../../shared/constants/locales.js';
import type { Role } from '../../shared/constants/roles.js';
import { InternalError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { Database } from '../../shared/types/database.js';
import type { Profile, ProfileUpdate } from './users.types.js';

type ProfileUpdateRow = Database['public']['Tables']['profiles']['Update'];

const PROFILE_COLUMNS =
  'id, display_name, preferred_locale, save_private_entries, onboarding_completed_at, deletion_requested_at, created_at, updated_at';

const profileRowSchema = z.object({
  id: z.string(),
  display_name: z.string().nullable(),
  preferred_locale: z.enum(LOCALES),
  save_private_entries: z.boolean(),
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
    preferredLocale: r.preferred_locale,
    savePrivateEntries: r.save_private_entries,
    onboardingCompletedAt: r.onboarding_completed_at,
    deletionRequestedAt: r.deletion_requested_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function getProfile(db: UserScopedClient, userId: string): Promise<Profile> {
  const { data, error } = await db
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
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
  if (update.preferredLocale !== undefined) row.preferred_locale = update.preferredLocale;
  if (update.savePrivateEntries !== undefined) row.save_private_entries = update.savePrivateEntries;

  const { data, error } = await db
    .from('profiles')
    .update(row)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toProfile(data);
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
