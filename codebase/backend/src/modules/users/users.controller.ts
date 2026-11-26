import type { RequestHandler } from 'express';
import { sendData, sendList } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  DeletedUserDto,
  DeletionRequestDto,
  ListDeletionRequestsQuery,
  MeDto,
  OnboardingBody,
  UpdateMeBody,
  UserIdParams,
} from './users.schemas.js';
import {
  completeOnboarding,
  deleteRequestedAccount,
  getMe,
  listDeletionRequestPage,
  requestDeletion,
  updateMe,
} from './users.service.js';

export const getMeHandler: RequestHandler = async (req, res) => {
  const me: MeDto = await getMe(getRequestContext(req));
  sendData(res, me);
};

export const updateMeHandler: RequestHandler<
  Record<string, string>,
  unknown,
  UpdateMeBody
> = async (req, res) => {
  const me: MeDto = await updateMe(getRequestContext(req), req.body);
  sendData(res, me);
};

export const onboardingHandler: RequestHandler<
  Record<string, string>,
  unknown,
  OnboardingBody
> = async (req, res) => {
  const me: MeDto = await completeOnboarding(getRequestContext(req), req.body);
  sendData(res, me);
};

export const deletionRequestHandler: RequestHandler = async (req, res) => {
  const me: MeDto = await requestDeletion(getRequestContext(req));
  sendData(res, me);
};

export const listDeletionRequestsHandler: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  ListDeletionRequestsQuery
> = async (req, res) => {
  const { limit, cursor } = req.query;
  const page = await listDeletionRequestPage(getRequestContext(req), { limit, cursor });
  const data: DeletionRequestDto[] = page.items;
  sendList(res, data, { nextCursor: page.nextCursor, limit });
};

export const deleteUserHandler: RequestHandler<UserIdParams> = async (req, res) => {
  const result: DeletedUserDto = await deleteRequestedAccount(
    getRequestContext(req),
    req.params.id,
  );
  sendData(res, result);
};
