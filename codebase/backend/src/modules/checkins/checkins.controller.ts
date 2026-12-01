import type { RequestHandler } from 'express';
import { sendCreated, sendList, sendNoContent } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type { CheckinIdParams, CreateCheckinBody, ListCheckinsQuery } from './checkins.schemas.js';
import { createCheckin, listCheckinPage, removeCheckin } from './checkins.service.js';

type NoParams = Record<string, string>;

export const createCheckinHandler: RequestHandler<NoParams, unknown, CreateCheckinBody> = async (
  req,
  res,
) => {
  sendCreated(res, await createCheckin(getRequestContext(req), req.body));
};

export const listCheckinsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListCheckinsQuery
> = async (req, res) => {
  const { from, to, limit, cursor } = req.query;
  const page = await listCheckinPage(getRequestContext(req), { from, to }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const deleteCheckinHandler: RequestHandler<CheckinIdParams> = async (req, res) => {
  await removeCheckin(getRequestContext(req), req.params.id);
  sendNoContent(res);
};
