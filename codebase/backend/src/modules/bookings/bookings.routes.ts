import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import {
  cancelBookingHandler,
  createBookingRequestHandler,
  listIncomingRequestsHandler,
  listMyBookingsHandler,
  professionalActionHandler,
} from './bookings.controller.js';
import {
  bookingIdParamsSchema,
  createBookingRequestBodySchema,
  listBookingsQuerySchema,
  professionalActionParamsSchema,
} from './bookings.schemas.js';

/**
 * Mounted on the authenticated router at `/booking-requests`. Consumers request and cancel;
 * professionals confirm, decline and complete. Ownership is checked in the service.
 */
export const bookingRequestsRouter = Router();

bookingRequestsRouter.post(
  '/',
  requireRole('consumer'),
  validate({ body: createBookingRequestBodySchema }),
  createBookingRequestHandler,
);
bookingRequestsRouter.post(
  '/:id/cancel',
  requireRole('consumer'),
  validate({ params: bookingIdParamsSchema }),
  cancelBookingHandler,
);
bookingRequestsRouter.post(
  '/:id/:action',
  requireRole('professional'),
  validate({ params: professionalActionParamsSchema }),
  professionalActionHandler,
);

/** Mounted on the authenticated router at `/me/bookings`. The caller's own requests. */
export const meBookingsRouter = Router();

meBookingsRouter.use(requireRole('consumer'));
meBookingsRouter.get('/', validate({ query: listBookingsQuerySchema }), listMyBookingsHandler);

/** Mounted on the authenticated router at `/me/professional/requests`. Requests to the caller. */
export const meProfessionalRequestsRouter = Router();

meProfessionalRequestsRouter.use(requireRole('professional'));
meProfessionalRequestsRouter.get(
  '/',
  validate({ query: listBookingsQuerySchema }),
  listIncomingRequestsHandler,
);
