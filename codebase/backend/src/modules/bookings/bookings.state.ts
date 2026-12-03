import type { SlotStatus } from '../professionals/index.js';
import type { BookingActor, BookingStatus } from './bookings.types.js';

/**
 * The booking request state machine. Every status change goes through `nextStatus`; the database
 * only accepts the target statuses each actor may set (RLS) and the slot follows through the
 * `sync_slot_on_booking_status` trigger, as described by `SLOT_STATUS_AFTER`.
 */

export const CONSUMER_ACTIONS = ['cancel'] as const;
export type ConsumerAction = (typeof CONSUMER_ACTIONS)[number];

export const PROFESSIONAL_ACTIONS = ['confirm', 'decline', 'complete'] as const;
export type ProfessionalAction = (typeof PROFESSIONAL_ACTIONS)[number];

export type BookingAction = ConsumerAction | ProfessionalAction;

type Transition = {
  actor: BookingActor;
  action: BookingAction;
  from: BookingStatus;
  to: BookingStatus;
};

const TRANSITIONS: readonly Transition[] = [
  { actor: 'consumer', action: 'cancel', from: 'requested', to: 'cancelled_by_user' },
  { actor: 'consumer', action: 'cancel', from: 'confirmed', to: 'cancelled_by_user' },
  { actor: 'professional', action: 'confirm', from: 'requested', to: 'confirmed' },
  { actor: 'professional', action: 'decline', from: 'requested', to: 'declined' },
  // Declining an already confirmed session cancels it on the professional's side.
  { actor: 'professional', action: 'decline', from: 'confirmed', to: 'cancelled_by_professional' },
  { actor: 'professional', action: 'complete', from: 'confirmed', to: 'completed' },
];

/** The status an action leads to, or null when the action is not allowed from `from`. */
export function nextStatus(
  actor: BookingActor,
  action: BookingAction,
  from: BookingStatus,
): BookingStatus | null {
  const transition = TRANSITIONS.find(
    (t) => t.actor === actor && t.action === action && t.from === from,
  );
  return transition ? transition.to : null;
}

/** Slot status after a booking reaches a status (applied by the database trigger). */
export const SLOT_STATUS_AFTER: Partial<Record<BookingStatus, SlotStatus>> = {
  requested: 'held',
  confirmed: 'booked',
  declined: 'open',
  cancelled_by_user: 'open',
  cancelled_by_professional: 'open',
};

/** The professional's decision time is recorded when they confirm or decline a request. */
export function isDecision(from: BookingStatus, to: BookingStatus): boolean {
  return from === 'requested' && (to === 'confirmed' || to === 'declined');
}

/**
 * Timing rules: a session can be confirmed or cancelled only before it starts, and completed
 * only once it has started. Declining is always possible, so stale requests can be cleared.
 */
export function timingProblem(
  action: BookingAction,
  startsAt: string,
  now: Date = new Date(),
): string | null {
  const started = new Date(startsAt).getTime() <= now.getTime();
  if ((action === 'confirm' || action === 'cancel') && started) {
    return 'This session has already started';
  }
  if (action === 'complete' && !started) {
    return 'A session can be completed only after it starts';
  }
  return null;
}
