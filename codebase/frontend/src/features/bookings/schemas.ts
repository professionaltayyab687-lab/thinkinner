import { z } from 'zod';

import { PROFESSIONAL_TYPES } from '@/constants/professionals';

export const BOOKING_STATUSES = [
  'requested',
  'confirmed',
  'declined',
  'cancelled_by_user',
  'cancelled_by_professional',
  'completed',
] as const;

export const BOOKING_MESSAGE_MAX = 500;

/** The caller's own booking request (`/booking-requests`, `/me/bookings`). */
export const bookingSchema = z.object({
  id: z.uuid(),
  status: z.enum(BOOKING_STATUSES),
  message: z.string().nullable(),
  startsAt: z.string(),
  endsAt: z.string(),
  createdAt: z.string(),
  professional: z
    .object({
      id: z.uuid(),
      displayName: z.string(),
      title: z.string().nullable(),
      professionalType: z.enum(PROFESSIONAL_TYPES),
    })
    .nullable(),
});

export const bookingMessageSchema = z.object({
  message: z.string().max(BOOKING_MESSAGE_MAX, 'tooLong'),
});
