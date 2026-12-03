import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';
import { PROFESSIONAL_ACTIONS } from './bookings.state.js';
import { BOOKING_STATUSES } from './bookings.types.js';

export const bookingIdParamsSchema = z.object({ id: z.uuid() });
export type BookingIdParams = z.infer<typeof bookingIdParamsSchema>;

export const professionalActionParamsSchema = z.object({
  id: z.uuid(),
  action: z.enum(PROFESSIONAL_ACTIONS),
});
export type ProfessionalActionParams = z.infer<typeof professionalActionParamsSchema>;

export const createBookingRequestBodySchema = z.object({
  slotId: z.uuid(),
  // An empty or whitespace-only message counts as no message.
  message: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .default(null)
    .transform((message) => (message ? message : null)),
});
export type CreateBookingRequestBody = z.infer<typeof createBookingRequestBodySchema>;

export const listBookingsQuerySchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  ...paginationQueryShape,
});
export type ListBookingsQuery = z.infer<typeof listBookingsQuerySchema>;
