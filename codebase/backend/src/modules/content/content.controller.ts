import type { RequestHandler } from 'express';
import { sendCreated, sendData, sendList, sendNoContent } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  AdminListLessonsQuery,
  CreateLessonBody,
  EditorialActionParams,
  IdParams,
  ListLessonsQuery,
  SlugParams,
  UpdateLessonBody,
} from './content.schemas.js';
import {
  createLesson,
  deleteLesson,
  getLesson,
  getLessonForAdmin,
  getTopic,
  getTopics,
  listAdminLessonPage,
  listLessonPage,
  transitionLesson,
  updateLesson,
} from './content.service.js';

type NoParams = Record<string, string>;

// Public ----------------------------------------------------------------------

export const listTopicsHandler: RequestHandler = async (_req, res) => {
  sendData(res, await getTopics());
};

export const getTopicHandler: RequestHandler<SlugParams> = async (req, res) => {
  sendData(res, await getTopic(req.params.slug));
};

export const listLessonsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListLessonsQuery
> = async (req, res) => {
  const { limit, cursor, topic, q } = req.query;
  const page = await listLessonPage({ topic, q }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const getLessonHandler: RequestHandler<SlugParams> = async (req, res) => {
  sendData(res, await getLesson(req.params.slug));
};

// Admin -----------------------------------------------------------------------

export const adminListLessonsHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  AdminListLessonsQuery
> = async (req, res) => {
  const { limit, cursor, ...filters } = req.query;
  const page = await listAdminLessonPage(getRequestContext(req), filters, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const adminGetLessonHandler: RequestHandler<IdParams> = async (req, res) => {
  sendData(res, await getLessonForAdmin(getRequestContext(req), req.params.id));
};

export const adminCreateLessonHandler: RequestHandler<
  NoParams,
  unknown,
  CreateLessonBody
> = async (req, res) => {
  sendCreated(res, await createLesson(getRequestContext(req), req.body));
};

export const adminUpdateLessonHandler: RequestHandler<
  IdParams,
  unknown,
  UpdateLessonBody
> = async (req, res) => {
  sendData(res, await updateLesson(getRequestContext(req), req.params.id, req.body));
};

export const adminLessonActionHandler: RequestHandler<EditorialActionParams> = async (req, res) => {
  const { id, action } = req.params;
  sendData(res, await transitionLesson(getRequestContext(req), id, action));
};

export const adminDeleteLessonHandler: RequestHandler<IdParams> = async (req, res) => {
  await deleteLesson(getRequestContext(req), req.params.id);
  sendNoContent(res);
};
