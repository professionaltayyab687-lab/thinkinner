import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import {
  adminCreateLessonHandler,
  adminDeleteLessonHandler,
  adminGetLessonHandler,
  adminLessonActionHandler,
  adminListLessonsHandler,
  adminUpdateLessonHandler,
  getLessonHandler,
  getTopicHandler,
  listLessonsHandler,
  listTopicsHandler,
} from './content.controller.js';
import {
  adminListLessonsQuerySchema,
  createLessonBodySchema,
  editorialActionParamsSchema,
  idParamsSchema,
  listLessonsQuerySchema,
  slugParamsSchema,
  updateLessonBodySchema,
} from './content.schemas.js';

/** Mounted on the public router at `/topics`. */
export const topicsRouter = Router();

topicsRouter.get('/', listTopicsHandler);
topicsRouter.get('/:slug', validate({ params: slugParamsSchema }), getTopicHandler);

/** Mounted on the public router at `/lessons`. */
export const lessonsRouter = Router();

lessonsRouter.get('/', validate({ query: listLessonsQuerySchema }), listLessonsHandler);
lessonsRouter.get('/:slug', validate({ params: slugParamsSchema }), getLessonHandler);

/** Mounted at `/admin/lessons`. Content is platform-admin work (RLS write policies agree). */
export const lessonsAdminRouter = Router();

lessonsAdminRouter.use(requireRole('platform_admin'));
lessonsAdminRouter.get('/', validate({ query: adminListLessonsQuerySchema }), adminListLessonsHandler);
lessonsAdminRouter.post('/', validate({ body: createLessonBodySchema }), adminCreateLessonHandler);
lessonsAdminRouter.get('/:id', validate({ params: idParamsSchema }), adminGetLessonHandler);
lessonsAdminRouter.patch(
  '/:id',
  validate({ params: idParamsSchema, body: updateLessonBodySchema }),
  adminUpdateLessonHandler,
);
lessonsAdminRouter.delete('/:id', validate({ params: idParamsSchema }), adminDeleteLessonHandler);
lessonsAdminRouter.post(
  '/:id/:action',
  validate({ params: editorialActionParamsSchema }),
  adminLessonActionHandler,
);
