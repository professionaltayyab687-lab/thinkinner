import { ConflictError, UnprocessableError } from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { getOwnProfile, getProfessionalRefs } from '../professionals/index.js';
import { recordActivity, recordActivityForUserAsService } from '../progress/index.js';
import { getDisplayNames } from '../users/index.js';
import {
  type BookingOwner,
  createBookingRequest,
  getBooking,
  listBookings,
  updateBookingStatus,
} from './bookings.repository.js';
import {
  type BookingAction,
  isDecision,
  nextStatus,
  type ProfessionalAction,
  timingProblem,
} from './bookings.state.js';
import type {
  BookingActor,
  BookingFilters,
  BookingRecord,
  BookingRequestInput,
  ConsumerBooking,
  ProfessionalBookingRequest,
} from './bookings.types.js';

// Ownership: every lookup and update filters on the caller's side of the booking (consumer_id or
// professional_id = ctx.userId), and RLS agrees. Counterpart names are read with the service
// client, so these functions are called only from routes guarded by `requireRole`.

type PageResult<T> = { items: T[]; nextCursor: string | null };

const ACTION_PAST: Record<BookingAction, string> = {
  cancel: 'cancelled',
  confirm: 'confirmed',
  decline: 'declined',
  complete: 'completed',
};

function ownerOf(ctx: RequestContext, actor: BookingActor): BookingOwner {
  return { actor, userId: ctx.userId };
}

function baseView(b: BookingRecord): Omit<ConsumerBooking, 'professional'> {
  return {
    id: b.id,
    status: b.status,
    message: b.message,
    startsAt: b.startsAt,
    endsAt: b.endsAt,
    decidedAt: b.decidedAt,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  };
}

async function toConsumerBookings(bookings: BookingRecord[]): Promise<ConsumerBooking[]> {
  const refs = await getProfessionalRefs(bookings.map((b) => b.professionalId));
  return bookings.map((b) => ({ ...baseView(b), professional: refs.get(b.professionalId) ?? null }));
}

async function toConsumerBooking(booking: BookingRecord): Promise<ConsumerBooking> {
  const refs = await getProfessionalRefs([booking.professionalId]);
  return { ...baseView(booking), professional: refs.get(booking.professionalId) ?? null };
}

/** Only the consumer's display name and message reach the professional; never their id. */
async function toProfessionalRequests(
  bookings: BookingRecord[],
): Promise<ProfessionalBookingRequest[]> {
  const names = await getDisplayNames(bookings.map((b) => b.consumerId));
  return bookings.map((b) => ({
    ...baseView(b),
    consumer: { displayName: names.get(b.consumerId) ?? null },
  }));
}

async function toProfessionalRequest(booking: BookingRecord): Promise<ProfessionalBookingRequest> {
  const names = await getDisplayNames([booking.consumerId]);
  return { ...baseView(booking), consumer: { displayName: names.get(booking.consumerId) ?? null } };
}

/** Applies one state-machine transition on the caller's side and returns the updated booking. */
async function transition(
  ctx: RequestContext,
  actor: BookingActor,
  id: string,
  action: BookingAction,
): Promise<{ before: BookingRecord; after: BookingRecord }> {
  const owner = ownerOf(ctx, actor);
  const before = await getBooking(ctx.db, owner, id);
  const to = nextStatus(actor, action, before.status);
  if (!to) throw new ConflictError(`This request can't be ${ACTION_PAST[action]} now`);
  const problem = timingProblem(action, before.startsAt);
  if (problem) throw new UnprocessableError(problem);

  await updateBookingStatus(ctx.db, owner, id, {
    from: before.status,
    to,
    decidedAt: isDecision(before.status, to) ? new Date().toISOString() : null,
  });
  return { before, after: await getBooking(ctx.db, owner, id) };
}

// Consumer --------------------------------------------------------------------

/** Requests an open slot of a verified professional; the slot is held until they decide. */
export async function requestBooking(
  ctx: RequestContext,
  input: BookingRequestInput,
): Promise<ConsumerBooking> {
  const id = await createBookingRequest(ctx.db, input);
  await recordActivity(ctx, { type: 'booking_requested', refType: 'booking_request', refId: id });
  return toConsumerBooking(await getBooking(ctx.db, ownerOf(ctx, 'consumer'), id));
}

export async function listMyBookingPage(
  ctx: RequestContext,
  filters: BookingFilters,
  page: PageRequest,
): Promise<PageResult<ConsumerBooking>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listBookings(ctx.db, ownerOf(ctx, 'consumer'), filters, {
    limit: page.limit,
    after,
  });
  const { items, nextCursor } = toPage(rows, page.limit, (r) => ({ at: r.createdAt, id: r.id }));
  return { items: await toConsumerBookings(items), nextCursor };
}

export async function cancelMyBooking(ctx: RequestContext, id: string): Promise<ConsumerBooking> {
  const { after } = await transition(ctx, 'consumer', id, 'cancel');
  return toConsumerBooking(after);
}

// Professional ----------------------------------------------------------------

export async function listIncomingRequestPage(
  ctx: RequestContext,
  filters: BookingFilters,
  page: PageRequest,
): Promise<PageResult<ProfessionalBookingRequest>> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listBookings(ctx.db, ownerOf(ctx, 'professional'), filters, {
    limit: page.limit,
    after,
  });
  const { items, nextCursor } = toPage(rows, page.limit, (r) => ({ at: r.createdAt, id: r.id }));
  return { items: await toProfessionalRequests(items), nextCursor };
}

/**
 * Confirm, decline or complete a request. Confirming needs a verified profile (a suspended
 * professional can still decline or complete). Confirmation is recorded in the consumer's journey.
 */
export async function actOnRequest(
  ctx: RequestContext,
  id: string,
  action: ProfessionalAction,
): Promise<ProfessionalBookingRequest> {
  if (action === 'confirm') {
    const profile = await getOwnProfile(ctx);
    if (profile.verificationStatus !== 'verified') {
      throw new UnprocessableError('Your profile must be verified to confirm requests');
    }
  }
  const { before, after } = await transition(ctx, 'professional', id, action);
  if (after.status === 'confirmed') {
    await recordActivityForUserAsService(before.consumerId, {
      type: 'booking_confirmed',
      refType: 'booking_request',
      refId: id,
    });
  }
  return toProfessionalRequest(after);
}
