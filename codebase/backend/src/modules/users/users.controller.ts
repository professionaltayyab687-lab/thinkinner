import type { RequestHandler } from 'express';
import { sendData } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type { MeDto, UpdateMeBody } from './users.schemas.js';
import { getMe, updateMe } from './users.service.js';

export const getMeHandler: RequestHandler = async (req, res) => {
  const me: MeDto = await getMe(getRequestContext(req));
  sendData(res, me);
};

export const updateMeHandler: RequestHandler<Record<string, string>, unknown, UpdateMeBody> = async (
  req,
  res,
) => {
  const me: MeDto = await updateMe(getRequestContext(req), req.body);
  sendData(res, me);
};
