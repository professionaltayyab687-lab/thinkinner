import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import { editorialActionParamsSchema, idParamsSchema, slugParamsSchema } from '../content/index.js';
import {
  adminCreateExerciseHandler,
  adminDeleteExerciseHandler,
  adminExerciseActionHandler,
  adminGetExerciseHandler,
  adminListExercisesHandler,
  adminUpdateExerciseHandler,
  getExerciseHandler,
  listExercisesHandler,
} from './exercises.controller.js';
import {
  adminListExercisesQuerySchema,
  createExerciseBodySchema,
  listExercisesQuerySchema,
  updateExerciseBodySchema,
} from './exercises.schemas.js';

/** Mounted on the public router at `/exercises`. */
export const exercisesRouter = Router();

exercisesRouter.get('/', validate({ query: listExercisesQuerySchema }), listExercisesHandler);
exercisesRouter.get('/:slug', validate({ params: slugParamsSchema }), getExerciseHandler);

/** Mounted at `/admin/exercises`. Content is platform-admin work (RLS write policies agree). */
export const exercisesAdminRouter = Router();

exercisesAdminRouter.use(requireRole('platform_admin'));
exercisesAdminRouter.get(
  '/',
  validate({ query: adminListExercisesQuerySchema }),
  adminListExercisesHandler,
);
exercisesAdminRouter.post(
  '/',
  validate({ body: createExerciseBodySchema }),
  adminCreateExerciseHandler,
);
exercisesAdminRouter.get('/:id', validate({ params: idParamsSchema }), adminGetExerciseHandler);
exercisesAdminRouter.patch(
  '/:id',
  validate({ params: idParamsSchema, body: updateExerciseBodySchema }),
  adminUpdateExerciseHandler,
);
exercisesAdminRouter.delete(
  '/:id',
  validate({ params: idParamsSchema }),
  adminDeleteExerciseHandler,
);
exercisesAdminRouter.post(
  '/:id/:action',
  validate({ params: editorialActionParamsSchema }),
  adminExerciseActionHandler,
);
