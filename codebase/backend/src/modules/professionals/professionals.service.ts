import { anonClient } from '../../integrations/supabase/index.js';
import { ConflictError, UnprocessableError } from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { recordAudit } from '../audit/index.js';
import { getUserEmail, grantRole, grantRoleByEmail } from '../users/index.js';
import {
  countProfiles,
  getOwnSlot,
  getProfile,
  getVerifiedProfile,
  insertCredentialReview,
  insertInvitedProfileAsService,
  insertSlot,
  inviteUserAsService,
  listCredentialReviews,
  listNextOpenSlotStarts,
  listOpenSlots,
  listProfessionalRefsAsService,
  listOwnSlots,
  listProfiles,
  listVerifiedProfessionals,
  removeOpenSlot,
  setVerificationStatusAsService,
  updateProfile,
} from './professionals.repository.js';
import type {
  AdminProfessional,
  AdminProfessionalDetail,
  InviteInput,
  ProfessionalDetail,
  ProfessionalFilters,
  ProfessionalListItem,
  ProfessionalProfile,
  ProfessionalProfileUpdate,
  ProfessionalRef,
  ProfessionalSummary,
  Slot,
  VerificationAction,
  VerificationStatus,
} from './professionals.types.js';

type PageResult<T> = { items: T[]; nextCursor: string | null };

const DAY_MS = 24 * 60 * 60 * 1000;
const PUBLIC_SLOT_DAYS = 14;
const DEFAULT_AVAILABILITY_DAYS = 60;

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}

// Public ----------------------------------------------------------------------
// Reads use the anon client and filter on `verified`, so no other profile is ever public, even
// when the caller is signed in as the professional or an admin.

export async function listProfessionalPage(
  filters: Omit<ProfessionalFilters, 'availableBefore'> & { availableWithinDays?: number | undefined },
  page: PageRequest,
): Promise<PageResult<ProfessionalListItem>> {
  const { availableWithinDays, ...rest } = filters;
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listVerifiedProfessionals(
    anonClient,
    {
      ...rest,
      availableBefore:
        availableWithinDays === undefined ? undefined : daysFromNow(availableWithinDays),
    },
    { limit: page.limit, after },
  );
  const result = toPage(rows, page.limit, (row) => ({ at: row.createdAt, id: row.id }));
  const nextSlots = await listNextOpenSlotStarts(
    anonClient,
    result.items.map((row) => row.id),
    daysFromNow(PUBLIC_SLOT_DAYS),
  );
  const items = result.items.map((row) => ({
    ...toPublicSummary(row),
    nextAvailableAt: nextSlots.get(row.id) ?? null,
  }));
  return { items, nextCursor: result.nextCursor };
}

/** A verified profile with its open slots for the next 14 days. */
export async function getProfessional(id: string): Promise<ProfessionalDetail> {
  const profile = await getVerifiedProfile(anonClient, id);
  const slots = await listOpenSlots(anonClient, id, daysFromNow(PUBLIC_SLOT_DAYS));
  return {
    ...toPublicSummary(profile),
    bio: profile.bio,
    approach: profile.approach,
    cancellationPolicy: profile.cancellationPolicy,
    slots,
  };
}

/** Only directory fields; verification details and timestamps stay private. */
function toPublicSummary(p: ProfessionalSummary): ProfessionalSummary {
  return {
    id: p.id,
    displayName: p.displayName,
    title: p.title,
    professionalType: p.professionalType,
    specialties: p.specialties,
    languages: p.languages,
    gender: p.gender,
    sessionFormats: p.sessionFormats,
    feePkr: p.feePkr,
    sessionMinutes: p.sessionMinutes,
    city: p.city,
    isDemo: p.isDemo,
  };
}

// Professional (own profile and availability) ---------------------------------

/** Booking counterpart names by id. Role-guarded routes only (reads with the service client). */
export async function getProfessionalRefs(ids: string[]): Promise<Map<string, ProfessionalRef>> {
  const refs = await listProfessionalRefsAsService([...new Set(ids)]);
  return new Map(refs.map((r) => [r.id, r]));
}

export async function getOwnProfile(ctx: RequestContext): Promise<ProfessionalProfile> {
  return getProfile(ctx.db, ctx.userId);
}

export async function updateOwnProfile(
  ctx: RequestContext,
  update: ProfessionalProfileUpdate,
): Promise<ProfessionalProfile> {
  await updateProfile(ctx.db, ctx.userId, update);
  return getProfile(ctx.db, ctx.userId);
}

const SUBMITTABLE: readonly VerificationStatus[] = ['invited', 'rejected'];

/** Sends the profile for review: `invited` (or `rejected`, after changes) → `pending`. */
export async function submitOwnProfile(ctx: RequestContext): Promise<ProfessionalProfile> {
  const profile = await getProfile(ctx.db, ctx.userId);
  if (!SUBMITTABLE.includes(profile.verificationStatus)) {
    throw new ConflictError('This profile is not waiting to be submitted');
  }
  if (!profile.bio || profile.languages.length === 0 || profile.sessionFormats.length === 0) {
    throw new UnprocessableError('Add a bio, at least one language and a session format first');
  }
  await setVerificationStatusAsService(ctx.userId, profile.verificationStatus, 'pending');
  await recordAudit({
    actorId: ctx.userId,
    action: 'professional.submitted',
    targetType: 'professional',
    targetId: ctx.userId,
    metadata: { from: profile.verificationStatus, to: 'pending' },
  });
  return getProfile(ctx.db, ctx.userId);
}

/** The caller's non-cancelled slots in a range (default: now to 60 days ahead). */
export async function listOwnAvailability(
  ctx: RequestContext,
  range: { from?: string | undefined; to?: string | undefined },
): Promise<Slot[]> {
  const from = range.from ?? new Date().toISOString();
  const to =
    range.to ??
    new Date(Date.parse(from) + DEFAULT_AVAILABILITY_DAYS * DAY_MS).toISOString();
  if (Date.parse(to) <= Date.parse(from)) return [];
  return listOwnSlots(ctx.db, ctx.userId, { from, to });
}

export async function addSlot(
  ctx: RequestContext,
  slot: { startsAt: string; endsAt: string },
): Promise<Slot> {
  // The profile must exist (slots reference it); 404 for a professional without one.
  await getProfile(ctx.db, ctx.userId);
  return insertSlot(ctx.db, ctx.userId, slot);
}

/** Only open slots; held or booked ones change through booking requests. */
export async function removeSlot(ctx: RequestContext, slotId: string): Promise<void> {
  const slot = await getOwnSlot(ctx.db, ctx.userId, slotId);
  if (slot.status !== 'open') throw new ConflictError('Only open slots can be removed');
  await removeOpenSlot(ctx.db, ctx.userId, slotId);
}

// Admin -----------------------------------------------------------------------

async function withEmail(profile: ProfessionalProfile): Promise<AdminProfessional> {
  return { ...profile, email: await getUserEmail(profile.id) };
}

/**
 * Invites a professional: sends a Supabase invite email (or reuses an existing account with that
 * email), grants the `professional` role and creates an `invited` profile. Audited.
 */
export async function inviteProfessional(
  ctx: RequestContext,
  input: InviteInput,
): Promise<AdminProfessional> {
  const invitedId = await inviteUserAsService(input.email, input.displayName);
  let userId: string;
  if (invitedId) {
    userId = invitedId;
    await grantRole(userId, 'professional', ctx.userId);
  } else {
    userId = (await grantRoleByEmail(input.email, 'professional', ctx.userId)).userId;
  }
  await insertInvitedProfileAsService(userId, {
    displayName: input.displayName,
    professionalType: input.professionalType,
  });
  await recordAudit({
    actorId: ctx.userId,
    action: 'professional.invited',
    targetType: 'professional',
    targetId: userId,
    metadata: { existingAccount: invitedId === null, professionalType: input.professionalType },
  });
  return withEmail(await getProfile(ctx.db, userId));
}

export async function listAdminProfessionalPage(
  ctx: RequestContext,
  filters: { status?: VerificationStatus | undefined },
  page: PageRequest,
): Promise<PageResult<AdminProfessional>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listProfiles(ctx.db, filters, { limit: page.limit, after });
  const result = toPage(rows, page.limit, (row) => ({ at: row.createdAt, id: row.id }));
  return { items: await Promise.all(result.items.map(withEmail)), nextCursor: result.nextCursor };
}

/** Full profile with its verification history. */
export async function getAdminProfessional(
  ctx: RequestContext,
  id: string,
): Promise<AdminProfessionalDetail> {
  const profile = await getProfile(ctx.db, id);
  const reviews = await listCredentialReviews(ctx.db, id);
  return { ...(await withEmail(profile)), reviews };
}

/** How many profiles are waiting for a review. */
export async function countPendingProfessionals(ctx: RequestContext): Promise<number> {
  return countProfiles(ctx.db, 'pending');
}

/** Which statuses each action accepts, and where it leads. */
const TRANSITIONS: Record<
  VerificationAction,
  { from: readonly VerificationStatus[]; to: VerificationStatus }
> = {
  verify: { from: ['pending', 'suspended'], to: 'verified' },
  reject: { from: ['pending'], to: 'rejected' },
  suspend: { from: ['verified'], to: 'suspended' },
};

/** Verify, reject or suspend. Writes a credential review and an audit entry. */
export async function reviewProfessional(
  ctx: RequestContext,
  id: string,
  action: VerificationAction,
  notes: string | null,
): Promise<AdminProfessional> {
  const current = await getProfile(ctx.db, id);
  const { from, to } = TRANSITIONS[action];
  if (!from.includes(current.verificationStatus)) {
    throw new ConflictError(`A ${current.verificationStatus} profile cannot be changed this way`);
  }
  if (id === ctx.userId) {
    throw new UnprocessableError('You cannot review your own profile');
  }
  await setVerificationStatusAsService(id, current.verificationStatus, to, ctx.userId);
  await insertCredentialReview(ctx.db, {
    professionalId: id,
    reviewerId: ctx.userId,
    decision: to,
    notes,
  });
  await recordAudit({
    actorId: ctx.userId,
    action: `professional.${to}`,
    targetType: 'professional',
    targetId: id,
    metadata: { from: current.verificationStatus, to },
  });
  return withEmail(await getProfile(ctx.db, id));
}
