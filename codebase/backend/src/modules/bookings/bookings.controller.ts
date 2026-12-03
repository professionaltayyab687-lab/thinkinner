import type { RequestHandler } from 'express';
import { sendCreated, sendData, sendList } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  BookingIdParams,
  CreateBookingRequestBody,
  ListBookingsQuery,
  ProfessionalActionParams,
} from './bookings.schemas.js';
import {
  actOnRequest,
  cancelMyBooking,
  listIncomingRequestPage,
  listMyBookingPage,
  requestBooking,
} from './bookings.service.js';

type NoParams = Record<string, string>;

// Consumer --------------------------------------------------------------------

export const createBookingRequestHandler: RequestHandler<
  NoParams,
  unknown,
  CreateBookingRequestBody
> = async (req, res) => {
  sendCreated(res, await requestBooking(getRequestContext(req), req.body));
};

export const listMyBookingsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListBookingsQuery
> = async (req, res) => {
  const { limit, cursor, status } = req.query;
  const page = await listMyBookingPage(getRequestContext(req), { status }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const cancelBookingHandler: RequestHandler<BookingIdParams> = async (req, res) => {
  sendData(res, await cancelMyBooking(getRequestContext(req), req.params.id));
};

// Professional ----------------------------------------------------------------

export const listIncomingRequestsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListBookingsQuery
> = async (req, res) => {
  const { limit, cursor, status } = req.query;
  const page = await listIncomingRequestPage(getRequestContext(req), { status }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const professionalActionHandler: RequestHandler<ProfessionalActionParams> = async (
  req,
  res,
) => {
  const { id, action } = req.params;
  sendData(res, await actOnRequest(getRequestContext(req), id, action));
};
