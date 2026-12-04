import type { z } from 'zod';

import type { bookingMessageSchema, bookingSchema } from '@/features/bookings/schemas';

export type Booking = z.infer<typeof bookingSchema>;
export type BookingMessageValues = z.infer<typeof bookingMessageSchema>;
