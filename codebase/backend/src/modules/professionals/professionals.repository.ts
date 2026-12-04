import type { PostgrestError } from '@supabase/supabase-js';
import { z } from 'zod';
import { serviceClient, type UserScopedClient } from '../../integrations/supabase/index.js';
import { ConflictError, InternalError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { Database } from '../../shared/types/database.js';
import {
  GENDERS,
  PROFESSIONAL_TYPES,
  SESSION_FORMATS,
  SLOT_STATUSES,
  VERIFICATION_STATUSES,
  type CredentialReview,
  type InviteInput,
  type ProfessionalFilters,
  type ProfessionalProfile,
  type ProfessionalProfileUpdate,
  type ProfessionalRef,
  type ProfessionalSummary,
  type PublicSlot,
  type Slot,
  type VerificationStatus,
} from './professionals.types.js';

/** Any client: the anon client for public reads, the user-scoped one otherwise. */
type Db = UserScopedClient;
type ProfileUpdateRow = Database['public']['Tables']['professional_profiles']['Update'];
type Page = { limit: number; after: CursorPosition | null };

// Rows ------------------------------------------------------------------------

const SUMMARY_COLUMNS =
  'user_id, display_name, title, professional_type, specialties, languages, gender, session_formats, fee_pkr, session_minutes, city, is_demo, created_at';
const PROFILE_COLUMNS = `${SUMMARY_COLUMNS}, bio, approach, cancellation_policy, verification_status, verified_at, verified_by, updated_at`;
const SLOT_COLUMNS = 'id, starts_at, ends_at, status';

const summaryRowSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  title: z.string().nullable(),
  professional_type: z.enum(PROFESSIONAL_TYPES),
  specialties: z.array(z.string()),
  languages: z.array(z.string()),
  gender: z.enum(GENDERS),
  session_formats: z.array(z.enum(SESSION_FORMATS)),
  fee_pkr: z.number().nullable(),
  session_minutes: z.number(),
  city: z.string().nullable(),
  is_demo: z.boolean(),
  created_at: z.string(),
});

const profileRowSchema = summaryRowSchema.extend({
  bio: z.string().nullable(),
  approach: z.string().nullable(),
  cancellation_policy: z.string().nullable(),
  verification_status: z.enum(VERIFICATION_STATUSES),
  verified_at: z.string().nullable(),
  verified_by: z.string().nullable(),
  updated_at: z.string(),
});

const slotRowSchema = z.object({
  id: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  status: z.enum(SLOT_STATUSES),
});

/** Summary plus the sort timestamp, so the service can build the next cursor. */
export type SummaryRow = ProfessionalSummary & { createdAt: string };

function toSummary(row: unknown): SummaryRow {
  const r = summaryRowSchema.parse(row);
  return {
    id: r.user_id,
    displayName: r.display_name,
    title: r.title,
    professionalType: r.professional_type,
    specialties: r.specialties,
    languages: r.languages,
    gender: r.gender,
    sessionFormats: r.session_formats,
    feePkr: r.fee_pkr,
    sessionMinutes: r.session_minutes,
    city: r.city,
    isDemo: r.is_demo,
    createdAt: r.created_at,
  };
}

function toProfile(row: unknown): ProfessionalProfile {
  const r = profileRowSchema.parse(row);
  return {
    ...toSummary(r),
    bio: r.bio,
    approach: r.approach,
    cancellationPolicy: r.cancellation_policy,
    verificationStatus: r.verification_status,
    verifiedAt: r.verified_at,
    verifiedBy: r.verified_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toSlot(row: unknown): Slot {
  const r = slotRowSchema.parse(row);
  return { id: r.id, startsAt: r.starts_at, endsAt: r.ends_at, status: r.status };
}

function toProfileUpdateRow(update: ProfessionalProfileUpdate): ProfileUpdateRow {
  const row: ProfileUpdateRow = {};
  if (update.displayName !== undefined) row.display_name = update.displayName;
  if (update.title !== undefined) row.title = update.title;
  if (update.bio !== undefined) row.bio = update.bio;
  if (update.approach !== undefined) row.approach = update.approach;
  if (update.specialties !== undefined) row.specialties = update.specialties;
  if (update.languages !== undefined) row.languages = update.languages;
  if (update.gender !== undefined) row.gender = update.gender;
  if (update.sessionFormats !== undefined) row.session_formats = update.sessionFormats;
  if (update.feePkr !== undefined) row.fee_pkr = update.feePkr;
  if (update.sessionMinutes !== undefined) row.session_minutes = update.sessionMinutes;
  if (update.cancellationPolicy !== undefined) row.cancellation_policy = update.cancellationPolicy;
  if (update.city !== undefined) row.city = update.city;
  return row;
}

/** Overlapping slots hit the exclusion constraint (23P01). */
function toSlotError(error: PostgrestError) {
  if (error.code === '23P01') {
    return new ConflictError('This time overlaps another slot');
  }
  return toAppError(error);
}

// Public directory ------------------------------------------------------------

/**
 * Verified professionals, oldest profile first. With `availableBefore`, only those with an open
 * future slot starting before it (inner join; RLS already limits slots to open future ones).
 */
export async function listVerifiedProfessionals(
  db: Db,
  filters: ProfessionalFilters,
  page: Page,
): Promise<SummaryRow[]> {
  const columns = filters.availableBefore
    ? `${SUMMARY_COLUMNS}, availability_slots!inner(id)`
    : SUMMARY_COLUMNS;
  let query = db.from('professional_profiles').select(columns).eq('verification_status', 'verified');
  if (filters.type) query = query.eq('professional_type', filters.type);
  if (filters.gender) query = query.eq('gender', filters.gender);
  if (filters.specialty) query = query.contains('specialties', [filters.specialty]);
  if (filters.language) query = query.contains('languages', [filters.language]);
  if (filters.maxFee !== undefined) query = query.lte('fee_pkr', filters.maxFee);
  if (filters.availableBefore) {
    query = query
      .eq('availability_slots.status', 'open')
      .gt('availability_slots.starts_at', new Date().toISOString())
      .lt('availability_slots.starts_at', filters.availableBefore);
  }
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.gt."${at}",and(created_at.eq."${at}",user_id.gt.${id})`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: true })
    .order('user_id', { ascending: true })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toSummary);
}

/** The soonest open slot start (between now and `until`) per professional id. */
export async function listNextOpenSlotStarts(
  db: Db,
  professionalIds: string[],
  until: string,
): Promise<Map<string, string>> {
  const next = new Map<string, string>();
  if (professionalIds.length === 0) return next;
  const { data, error } = await db
    .from('availability_slots')
    .select('professional_id, starts_at')
    .in('professional_id', professionalIds)
    .eq('status', 'open')
    .gt('starts_at', new Date().toISOString())
    .lt('starts_at', until)
    .order('starts_at', { ascending: true });
  if (error) throw toAppError(error);
  const rows = z.array(z.object({ professional_id: z.string(), starts_at: z.string() })).parse(data);
  for (const row of rows) {
    if (!next.has(row.professional_id)) next.set(row.professional_id, row.starts_at);
  }
  return next;
}

/** A verified profile, or NotFound. */
export async function getVerifiedProfile(db: Db, userId: string): Promise<ProfessionalProfile> {
  const { data, error } = await db
    .from('professional_profiles')
    .select(PROFILE_COLUMNS)
    .eq('user_id', userId)
    .eq('verification_status', 'verified')
    .single();
  if (error) throw toAppError(error);
  return toProfile(data);
}

/** Open slots of a professional between now and `until`, soonest first. */
export async function listOpenSlots(
  db: Db,
  professionalId: string,
  until: string,
): Promise<PublicSlot[]> {
  const { data, error } = await db
    .from('availability_slots')
    .select(SLOT_COLUMNS)
    .eq('professional_id', professionalId)
    .eq('status', 'open')
    .gt('starts_at', new Date().toISOString())
    .lt('starts_at', until)
    .order('starts_at', { ascending: true })
    .limit(200);
  if (error) throw toAppError(error);
  return z
    .array(z.unknown())
    .parse(data)
    .map(toSlot)
    .map(({ id, startsAt, endsAt }) => ({ id, startsAt, endsAt }));
}

/**
 * Name, title and type of the given professionals, whatever their verification status, so a
 * consumer still sees who a booking is with after the profile leaves the directory.
 */
export async function listProfessionalRefsAsService(
  userIds: string[],
): Promise<ProfessionalRef[]> {
  if (userIds.length === 0) return [];
  // RLS bypass: non-verified profiles are hidden from consumers; only these three fields are read.
  const { data, error } = await serviceClient
    .from('professional_profiles')
    .select('user_id, display_name, title, professional_type')
    .in('user_id', userIds);
  if (error) throw toAppError(error);
  return z
    .array(
      z.object({
        user_id: z.string(),
        display_name: z.string(),
        title: z.string().nullable(),
        professional_type: z.enum(PROFESSIONAL_TYPES),
      }),
    )
    .parse(data)
    .map((r) => ({
      id: r.user_id,
      displayName: r.display_name,
      title: r.title,
      professionalType: r.professional_type,
    }));
}

// Own and admin profiles ------------------------------------------------------

/** RLS shows the caller's own profile, and every profile to platform admins. */
export async function getProfile(db: Db, userId: string): Promise<ProfessionalProfile> {
  const { data, error } = await db
    .from('professional_profiles')
    .select(PROFILE_COLUMNS)
    .eq('user_id', userId)
    .single();
  if (error) throw toAppError(error);
  return toProfile(data);
}

/** The column grant limits what the owner can change; verification fields are not included. */
export async function updateProfile(
  db: Db,
  userId: string,
  update: ProfessionalProfileUpdate,
): Promise<void> {
  const { data, error } = await db
    .from('professional_profiles')
    .update(toProfileUpdateRow(update))
    .eq('user_id', userId)
    .select('user_id')
    .single();
  if (error) throw toAppError(error);
  z.object({ user_id: z.string() }).parse(data);
}

/** Admin list, newest first (RLS: platform admins read all). */
export async function listProfiles(
  db: Db,
  filters: { status?: VerificationStatus | undefined },
  page: Page,
): Promise<ProfessionalProfile[]> {
  let query = db.from('professional_profiles').select(PROFILE_COLUMNS);
  if (filters.status) query = query.eq('verification_status', filters.status);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.lt."${at}",and(created_at.eq."${at}",user_id.lt.${id})`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('user_id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toProfile);
}

/** Creates an `invited` profile. A second profile for the same user is a 409. */
export async function insertInvitedProfileAsService(
  userId: string,
  input: Omit<InviteInput, 'email'>,
): Promise<void> {
  // RLS bypass: there is no insert grant for users; profiles are created by the admin invite.
  const { error } = await serviceClient.from('professional_profiles').insert({
    user_id: userId,
    display_name: input.displayName,
    professional_type: input.professionalType,
    verification_status: 'invited',
  });
  if (error) {
    if (error.code === '23505') throw new ConflictError('This person already has a profile');
    throw toAppError(error);
  }
}

/**
 * Changes the verification status if it is still `from` (409 otherwise, e.g. a concurrent change).
 * `verified` also records who verified and when.
 */
export async function setVerificationStatusAsService(
  userId: string,
  from: VerificationStatus,
  to: VerificationStatus,
  verifiedBy?: string,
): Promise<void> {
  // RLS bypass: verification columns have no update grant for users (admins included).
  const row: ProfileUpdateRow = { verification_status: to };
  if (to === 'verified') {
    row.verified_at = new Date().toISOString();
    row.verified_by = verifiedBy ?? null;
  }
  const { data, error } = await serviceClient
    .from('professional_profiles')
    .update(row)
    .eq('user_id', userId)
    .eq('verification_status', from)
    .select('user_id');
  if (error) throw toAppError(error);
  if (z.array(z.unknown()).parse(data).length === 0) {
    throw new ConflictError('This profile changed in the meantime; reload and try again');
  }
}

/** Admin-only history row (RLS: platform admins insert with themselves as reviewer). */
export async function insertCredentialReview(
  db: Db,
  review: { professionalId: string; reviewerId: string; decision: string; notes: string | null },
): Promise<void> {
  const { error } = await db.from('credential_reviews').insert({
    professional_id: review.professionalId,
    reviewer_id: review.reviewerId,
    decision: review.decision,
    internal_notes: review.notes,
  });
  if (error) throw toAppError(error);
}

/** A professional's verification history, newest first (RLS: platform admins only). */
export async function listCredentialReviews(
  db: Db,
  professionalId: string,
): Promise<CredentialReview[]> {
  const { data, error } = await db
    .from('credential_reviews')
    .select('id, reviewer_id, decision, internal_notes, created_at')
    .eq('professional_id', professionalId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw toAppError(error);
  return z
    .array(
      z.object({
        id: z.string(),
        reviewer_id: z.string().nullable(),
        decision: z.enum(VERIFICATION_STATUSES),
        internal_notes: z.string().nullable(),
        created_at: z.string(),
      }),
    )
    .parse(data)
    .map((r) => ({
      id: r.id,
      reviewerId: r.reviewer_id,
      decision: r.decision,
      notes: r.internal_notes,
      createdAt: r.created_at,
    }));
}

export async function countProfiles(db: Db, status: VerificationStatus): Promise<number> {
  const { count, error } = await db
    .from('professional_profiles')
    .select('user_id', { count: 'exact', head: true })
    .eq('verification_status', status);
  if (error) throw toAppError(error);
  return z.number().int().min(0).parse(count);
}

// Invites ---------------------------------------------------------------------

/**
 * Sends a Supabase invite email. Returns the new user's id, or null when an account with this
 * email already exists (the caller then reuses that account).
 */
export async function inviteUserAsService(
  email: string,
  displayName: string,
): Promise<string | null> {
  // RLS bypass: inviting a user needs the auth admin API and the secret key.
  const { data, error } = await serviceClient.auth.admin.inviteUserByEmail(email, {
    data: { display_name: displayName },
  });
  if (error) {
    if (error.code === 'email_exists') return null;
    throw new InternalError(error);
  }
  return data.user.id;
}

// Availability ----------------------------------------------------------------

/** The caller's slots overlapping [from, to), soonest first (RLS: own slots). */
export async function listOwnSlots(
  db: Db,
  professionalId: string,
  range: { from: string; to: string },
): Promise<Slot[]> {
  const { data, error } = await db
    .from('availability_slots')
    .select(SLOT_COLUMNS)
    .eq('professional_id', professionalId)
    .neq('status', 'cancelled')
    .gt('ends_at', range.from)
    .lt('starts_at', range.to)
    .order('starts_at', { ascending: true })
    .limit(500);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toSlot);
}

export async function insertSlot(
  db: Db,
  professionalId: string,
  slot: { startsAt: string; endsAt: string },
): Promise<Slot> {
  const { data, error } = await db
    .from('availability_slots')
    .insert({ professional_id: professionalId, starts_at: slot.startsAt, ends_at: slot.endsAt })
    .select(SLOT_COLUMNS)
    .single();
  if (error) throw toSlotError(error);
  return toSlot(data);
}

/** The caller's slot, or NotFound (RLS hides other professionals' private slots). */
export async function getOwnSlot(db: Db, professionalId: string, slotId: string): Promise<Slot> {
  const { data, error } = await db
    .from('availability_slots')
    .select(SLOT_COLUMNS)
    .eq('id', slotId)
    .eq('professional_id', professionalId)
    .single();
  if (error) throw toAppError(error);
  return toSlot(data);
}

/**
 * Removes an open slot. A slot with booking history can't be deleted (foreign key), so it is
 * cancelled instead; either way it leaves the calendar. `status = open` guards against a booking
 * that arrives in between.
 */
export async function removeOpenSlot(
  db: Db,
  professionalId: string,
  slotId: string,
): Promise<void> {
  const { data, error } = await db
    .from('availability_slots')
    .delete()
    .eq('id', slotId)
    .eq('professional_id', professionalId)
    .eq('status', 'open')
    .select('id');
  if (!error) {
    if (z.array(z.unknown()).parse(data).length === 0) {
      throw new ConflictError('Only open slots can be removed');
    }
    return;
  }
  if (error.code !== '23503') throw toAppError(error);

  const cancelled = await db
    .from('availability_slots')
    .update({ status: 'cancelled' })
    .eq('id', slotId)
    .eq('professional_id', professionalId)
    .eq('status', 'open')
    .select('id');
  if (cancelled.error) throw toAppError(cancelled.error);
  if (z.array(z.unknown()).parse(cancelled.data).length === 0) {
    throw new ConflictError('Only open slots can be removed');
  }
}
