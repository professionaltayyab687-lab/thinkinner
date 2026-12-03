import type { ProfessionalRef } from '../professionals/index.js';

/** Values of the booking_requests status check constraint. Keep both in sync. */
export const BOOKING_STATUSES = [
  'requested',
  'confirmed',
  'declined',
  'cancelled_by_user',
  'cancelled_by_professional',
  'completed',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Who acts on a booking request. */
export type BookingActor = 'consumer' | 'professional';

/** A booking request with its slot times, as stored. Internal: never sent as is. */
export type BookingRecord = {
  id: string;
  consumerId: string;
  professionalId: string;
  slotId: string;
  status: BookingStatus;
  message: string | null;
  startsAt: string;
  endsAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type BookingView = Pick<
  BookingRecord,
  'id' | 'status' | 'message' | 'startsAt' | 'endsAt' | 'decidedAt' | 'createdAt' | 'updatedAt'
>;

/** The consumer's view: who the booking is with (null only if the profile no longer exists). */
export type ConsumerBooking = BookingView & { professional: ProfessionalRef | null };

/** The professional's view: the consumer's display name and message only, never their id. */
export type ProfessionalBookingRequest = BookingView & {
  consumer: { displayName: string | null };
};

export type BookingFilters = { status?: BookingStatus | undefined };

export type BookingRequestInput = { slotId: string; message: string | null };
