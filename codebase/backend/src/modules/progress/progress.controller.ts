import type { RequestHandler } from 'express';
import { sendCreated, sendData, sendList, sendNoContent } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  CreatePrivateEntryBody,
  EntryIdParams,
  ExerciseIdParams,
  LessonIdParams,
  LessonProgressBody,
  ListPrivateEntriesQuery,
} from './progress.schemas.js';
import {
  completeExercise,
  createPrivateEntry,
  getJourney,
  getMyExerciseCompletions,
  getMyLessonProgress,
  listPrivateEntryPage,
  removePrivateEntry,
  setLessonProgress,
} from './progress.service.js';

type NoParams = Record<string, string>;

export const getJourneyHandler: RequestHandler = async (req, res) => {
  sendData(res, await getJourney(getRequestContext(req)));
};

export const listLessonProgressHandler: RequestHandler = async (req, res) => {
  sendData(res, await getMyLessonProgress(getRequestContext(req)));
};

export const putLessonProgressHandler: RequestHandler<
  LessonIdParams,
  unknown,
  LessonProgressBody
> = async (req, res) => {
  const progress = await setLessonProgress(
    getRequestContext(req),
    req.params.lessonId,
    req.body.status,
  );
  sendData(res, progress);
};

export const listExerciseCompletionsHandler: RequestHandler = async (req, res) => {
  sendData(res, await getMyExerciseCompletions(getRequestContext(req)));
};

export const createExerciseCompletionHandler: RequestHandler<ExerciseIdParams> = async (
  req,
  res,
) => {
  sendCreated(res, await completeExercise(getRequestContext(req), req.params.exerciseId));
};

export const listPrivateEntriesHandler: RequestHandler<
  NoParams,
  unknown,
  unknown,
  ListPrivateEntriesQuery
> = async (req, res) => {
  const { limit, cursor, kind } = req.query;
  const page = await listPrivateEntryPage(getRequestContext(req), { kind }, { limit, cursor });
  sendList(res, page.items, { nextCursor: page.nextCursor, limit });
};

export const createPrivateEntryHandler: RequestHandler<
  NoParams,
  unknown,
  CreatePrivateEntryBody
> = async (req, res) => {
  sendCreated(res, await createPrivateEntry(getRequestContext(req), req.body));
};

export const deletePrivateEntryHandler: RequestHandler<EntryIdParams> = async (req, res) => {
  await removePrivateEntry(getRequestContext(req), req.params.id);
  sendNoContent(res);
};
