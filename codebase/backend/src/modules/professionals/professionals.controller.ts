import type { RequestHandler } from 'express';
import { sendCreated, sendData, sendList, sendNoContent } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  AdminListProfessionalsQuery,
  CreateSlotBody,
  IdParams,
  InviteProfessionalBody,
  ListAvailabilityQuery,
  ListProfessionalsQuery,
  UpdateProfessionalProfileBody,
  VerificationActionBody,
  VerificationActionParams,
} from './professionals.schemas.js';
import {
  addSlot,
  countPendingProfessionals,
  getAdminProfessional,
  getOwnProfile,
  getProfessional,
  inviteProfessional,
  listAdminProfessionalPage,
  listOwnAvailability,
  listProfessionalPage,
  removeSlot,
  reviewProfessional,
  submitOwnProfile,
  updateOwnProfile,
} from './professionals.service.js';

type NoParams = Record<string, string>;

// Public ----------------------------------------------------------------------

export const listProfessionalsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListProfessionalsQuery
> = async (req, res) => {
  const { limit, cursor, ...filters } = req.query;
  const page = await listProfessionalPage(filters, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const getProfessionalHandler: RequestHandler<IdParams> = async (req, res) => {
  sendData(res, await getProfessional(req.params.id));
};

// Professional ----------------------------------------------------------------

export const getOwnProfileHandler: RequestHandler = async (req, res) => {
  sendData(res, await getOwnProfile(getRequestContext(req)));
};

export const updateOwnProfileHandler: RequestHandler<
  NoParams,
  unknown,
  UpdateProfessionalProfileBody
> = async (req, res) => {
  sendData(res, await updateOwnProfile(getRequestContext(req), req.body));
};

export const submitOwnProfileHandler: RequestHandler = async (req, res) => {
  sendData(res, await submitOwnProfile(getRequestContext(req)));
};

export const listAvailabilityHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListAvailabilityQuery
> = async (req, res) => {
  const { from, to } = req.query;
  sendData(res, await listOwnAvailability(getRequestContext(req), { from, to }));
};

export const createSlotHandler: RequestHandler<NoParams, unknown, CreateSlotBody> = async (
  req,
  res,
) => {
  sendCreated(res, await addSlot(getRequestContext(req), req.body));
};

export const deleteSlotHandler: RequestHandler<IdParams> = async (req, res) => {
  await removeSlot(getRequestContext(req), req.params.id);
  sendNoContent(res);
};

// Admin -----------------------------------------------------------------------

export const inviteProfessionalHandler: RequestHandler<
  NoParams,
  unknown,
  InviteProfessionalBody
> = async (req, res) => {
  sendCreated(res, await inviteProfessional(getRequestContext(req), req.body));
};

export const adminListProfessionalsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  AdminListProfessionalsQuery
> = async (req, res) => {
  const { limit, cursor, status } = req.query;
  const page = await listAdminProfessionalPage(getRequestContext(req), { status }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const pendingProfessionalCountHandler: RequestHandler = async (req, res) => {
  sendData(res, { count: await countPendingProfessionals(getRequestContext(req)) });
};

export const adminGetProfessionalHandler: RequestHandler<IdParams> = async (req, res) => {
  sendData(res, await getAdminProfessional(getRequestContext(req), req.params.id));
};

export const reviewProfessionalHandler: RequestHandler<
  VerificationActionParams,
  unknown,
  VerificationActionBody
> = async (req, res) => {
  const { id, action } = req.params;
  sendData(
    res,
    await reviewProfessional(getRequestContext(req), id, action, req.body.notes ?? null),
  );
};
