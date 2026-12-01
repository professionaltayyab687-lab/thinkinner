import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import {
  createExerciseCompletionHandler,
  createPrivateEntryHandler,
  deletePrivateEntryHandler,
  getJourneyHandler,
  listExerciseCompletionsHandler,
  listLessonProgressHandler,
  listPrivateEntriesHandler,
  putLessonProgressHandler,
} from './progress.controller.js';
import {
  createPrivateEntryBodySchema,
  entryIdParamsSchema,
  exerciseIdParamsSchema,
  lessonIdParamsSchema,
  lessonProgressBodySchema,
  listPrivateEntriesQuerySchema,
} from './progress.schemas.js';

/** Mounted on the authenticated router at `/me`. The caller's own progress and entries. */
export const meProgressRouter = Router();

meProgressRouter.get('/journey', getJourneyHandler);
meProgressRouter.get('/lesson-progress', listLessonProgressHandler);
meProgressRouter.put(
  '/lessons/:lessonId/progress',
  validate({ params: lessonIdParamsSchema, body: lessonProgressBodySchema }),
  putLessonProgressHandler,
);
meProgressRouter.get('/exercise-completions', listExerciseCompletionsHandler);
meProgressRouter.post(
  '/exercises/:exerciseId/completions',
  validate({ params: exerciseIdParamsSchema }),
  createExerciseCompletionHandler,
);
meProgressRouter.get(
  '/private-entries',
  validate({ query: listPrivateEntriesQuerySchema }),
  listPrivateEntriesHandler,
);
meProgressRouter.post(
  '/private-entries',
  validate({ body: createPrivateEntryBodySchema }),
  createPrivateEntryHandler,
);
meProgressRouter.delete(
  '/private-entries/:id',
  validate({ params: entryIdParamsSchema }),
  deletePrivateEntryHandler,
);
