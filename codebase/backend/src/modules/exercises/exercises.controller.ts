import type { RequestHandler } from 'express';
import { sendCreated, sendData, sendList, sendNoContent } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type { EditorialActionParams, IdParams, SlugParams } from '../content/index.js';
import type {
  AdminListExercisesQuery,
  CreateExerciseBody,
  ListExercisesQuery,
  UpdateExerciseBody,
} from './exercises.schemas.js';
import {
  createExercise,
  deleteExercise,
  getExercise,
  getExerciseForAdmin,
  listAdminExercisePage,
  listExercisePage,
  transitionExercise,
  updateExercise,
} from './exercises.service.js';

type NoParams = Record<string, string>;

export const listExercisesHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListExercisesQuery
> = async (req, res) => {
  const { limit, cursor, type } = req.query;
  const page = await listExercisePage({ type }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const getExerciseHandler: RequestHandler<SlugParams> = async (req, res) => {
  sendData(res, await getExercise(req.params.slug));
};

export const adminListExercisesHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  AdminListExercisesQuery
> = async (req, res) => {
  const { limit, cursor, ...filters } = req.query;
  const page = await listAdminExercisePage(getRequestContext(req), filters, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const adminGetExerciseHandler: RequestHandler<IdParams> = async (req, res) => {
  sendData(res, await getExerciseForAdmin(getRequestContext(req), req.params.id));
};

export const adminCreateExerciseHandler: RequestHandler<
  NoParams,
  unknown,
  CreateExerciseBody
> = async (req, res) => {
  sendCreated(res, await createExercise(getRequestContext(req), req.body));
};

export const adminUpdateExerciseHandler: RequestHandler<
  IdParams,
  unknown,
  UpdateExerciseBody
> = async (req, res) => {
  sendData(res, await updateExercise(getRequestContext(req), req.params.id, req.body));
};

export const adminExerciseActionHandler: RequestHandler<EditorialActionParams> = async (
  req,
  res,
) => {
  const { id, action } = req.params;
  sendData(res, await transitionExercise(getRequestContext(req), id, action));
};

export const adminDeleteExerciseHandler: RequestHandler<IdParams> = async (req, res) => {
  await deleteExercise(getRequestContext(req), req.params.id);
  sendNoContent(res);
};
