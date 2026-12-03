import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import {
  ConflictError,
  NotFoundError,
  UnauthenticatedError,
  UnprocessableError,
} from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import type { Database } from '../../shared/types/database.js';
import {
  BOOKING_STATUSES,
  type BookingActor,
  type BookingFilters,
  type BookingRecord,
  type BookingRequestInput,
  type BookingStatus,
} from './bookings.types.js';

// Every query runs on the caller's user-scoped client and filters on the caller's side of the
// booking (consumer or professional); RLS limits booking_requests to the two people involved.

type Db = UserScopedClient;
type BookingUpdateRow = Database['public']['Tables']['booking_requests']['Update'];
type Page = { limit: number; after: CursorPosition | null };

/** The caller's side of a booking. */
export type BookingOwner = { actor: BookingActor; userId: string };

const OWNER_COLUMN = { consumer: 'consumer_id', professional: 'professional_id' } as const;

// The slot is embedded through the (slot_id, professional_id) foreign key. RLS shows the slot to
// its professional and to every consumer who has a booking on it.
const BOOKING_COLUMNS =
  'id, consumer_id, professional_id, slot_id, status, message, decided_at, created_at, updated_at, availability_slots(starts_at, ends_at)';

const bookingRowSchema = z.object({
  id: z.string(),
  consumer_id: z.string(),
  professional_id: z.string(),
  slot_id: z.string(),
  status: z.enum(BOOKING_STATUSES),
  message: z.string().nullable(),
  decided_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  availability_slots: z.object({ starts_at: z.string(), ends_at: z.string() }),
});

function toBooking(row: unknown): BookingRecord {
  const r = bookingRowSchema.parse(row);
  return {
    id: r.id,
    consumerId: r.consumer_id,
    professionalId: r.professional_id,
    slotId: r.slot_id,
    status: r.status,
    message: r.message,
    startsAt: r.availability_slots.starts_at,
    endsAt: r.availability_slots.ends_at,
    decidedAt: r.decided_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/**
 * Creates a request through `request_booking()`, which checks the slot and holds it. Its
 * `P0001` messages and a lost race on the one-active-request-per-slot index map to API errors.
 */
export async function createBookingRequest(db: Db, input: BookingRequestInput): Promise<string> {
  const { data, error } = await db.rpc('request_booking', {
    slot_id: input.slotId,
    // The function turns an empty message into null.
    message: input.message ?? '',
  });
  if (error) {
    if (error.code === 'P0001') {
      switch (error.message) {
        case 'not_authenticated':
          throw new UnauthenticatedError();
        case 'slot_unavailable':
          throw new ConflictError('This time is no longer available');
        case 'professional_not_verified':
          throw new NotFoundError();
        case 'self_booking':
          throw new UnprocessableError('You cannot book a session with yourself');
      }
    }
    if (error.code === '23505') throw new ConflictError('This time is no longer available');
    throw toAppError(error);
  }
  return z.object({ id: z.string() }).parse(data).id;
}

/** A booking on the caller's side, or NotFound. */
export async function getBooking(db: Db, owner: BookingOwner, id: string): Promise<BookingRecord> {
  const { data, error } = await db
    .from('booking_requests')
    .select(BOOKING_COLUMNS)
    .eq('id', id)
    .eq(OWNER_COLUMN[owner.actor], owner.userId)
    .single();
  if (error) throw toAppError(error);
  return toBooking(data);
}

/** Bookings on the caller's side, newest request first. */
export async function listBookings(
  db: Db,
  owner: BookingOwner,
  filters: BookingFilters,
  page: Page,
): Promise<BookingRecord[]> {
  let query = db
    .from('booking_requests')
    .select(BOOKING_COLUMNS)
    .eq(OWNER_COLUMN[owner.actor], owner.userId);
  if (filters.status) query = query.eq('status', filters.status);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.lt."${at}",and(created_at.eq."${at}",id.lt.${id})`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toBooking);
}

/**
 * Moves a booking from `from` to `to` on the caller's side. The `from` guard turns a concurrent
 * change into a 409 instead of overwriting it.
 */
export async function updateBookingStatus(
  db: Db,
  owner: BookingOwner,
  id: string,
  change: { from: BookingStatus; to: BookingStatus; decidedAt: string | null },
): Promise<void> {
  const row: BookingUpdateRow = { status: change.to };
  if (change.decidedAt) row.decided_at = change.decidedAt;
  const { data, error } = await db
    .from('booking_requests')
    .update(row)
    .eq('id', id)
    .eq(OWNER_COLUMN[owner.actor], owner.userId)
    .eq('status', change.from)
    .select('id');
  if (error) throw toAppError(error);
  if (z.array(z.unknown()).parse(data).length === 0) {
    throw new ConflictError('This request changed in the meantime; reload and try again');
  }
}
