import { describe, expect, it } from 'vitest';
import {
  isDecision,
  nextStatus,
  SLOT_STATUS_AFTER,
  timingProblem,
  type BookingAction,
} from '../../src/modules/bookings/bookings.state.js';
import { BOOKING_STATUSES, type BookingActor } from '../../src/modules/bookings/bookings.types.js';

const ACTIONS: Record<BookingActor, readonly BookingAction[]> = {
  consumer: ['cancel', 'confirm', 'decline', 'complete'],
  professional: ['cancel', 'confirm', 'decline', 'complete'],
};

describe('booking state machine', () => {
  it('allows exactly the documented transitions', () => {
    const allowed: string[] = [];
    for (const actor of ['consumer', 'professional'] as const) {
      for (const action of ACTIONS[actor]) {
        for (const from of BOOKING_STATUSES) {
          const to = nextStatus(actor, action, from);
          if (to) allowed.push(`${actor} ${action} ${from} -> ${to}`);
        }
      }
    }
    expect(allowed.sort()).toEqual(
      [
        'consumer cancel requested -> cancelled_by_user',
        'consumer cancel confirmed -> cancelled_by_user',
        'professional confirm requested -> confirmed',
        'professional decline requested -> declined',
        'professional decline confirmed -> cancelled_by_professional',
        'professional complete confirmed -> completed',
      ].sort(),
    );
  });

  it('frees the slot on decline and cancellation, and books it on confirmation', () => {
    expect(SLOT_STATUS_AFTER.confirmed).toBe('booked');
    expect(SLOT_STATUS_AFTER.declined).toBe('open');
    expect(SLOT_STATUS_AFTER.cancelled_by_user).toBe('open');
    expect(SLOT_STATUS_AFTER.cancelled_by_professional).toBe('open');
  });

  it('records a decision time only for a first confirm or decline', () => {
    expect(isDecision('requested', 'confirmed')).toBe(true);
    expect(isDecision('requested', 'declined')).toBe(true);
    expect(isDecision('confirmed', 'completed')).toBe(false);
    expect(isDecision('confirmed', 'cancelled_by_professional')).toBe(false);
  });

  it('applies the timing rules around the start time', () => {
    const now = new Date('2026-12-04T10:00:00.000Z');
    const past = '2026-12-04T09:00:00.000Z';
    const future = '2026-12-04T11:00:00.000Z';

    expect(timingProblem('confirm', past, now)).not.toBeNull();
    expect(timingProblem('cancel', past, now)).not.toBeNull();
    expect(timingProblem('confirm', future, now)).toBeNull();
    expect(timingProblem('complete', future, now)).not.toBeNull();
    expect(timingProblem('complete', past, now)).toBeNull();
    expect(timingProblem('decline', past, now)).toBeNull();
    expect(timingProblem('decline', future, now)).toBeNull();
  });
});
