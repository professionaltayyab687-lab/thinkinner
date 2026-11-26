import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import {
  deleteUserHandler,
  deletionRequestHandler,
  getMeHandler,
  listDeletionRequestsHandler,
  onboardingHandler,
  updateMeHandler,
} from './users.controller.js';
import {
  listDeletionRequestsQuerySchema,
  onboardingBodySchema,
  updateMeBodySchema,
  userIdParamsSchema,
} from './users.schemas.js';

/** Mounted on the authenticated router at `/users`. */
export const usersRouter = Router();

usersRouter.get('/me', getMeHandler);
usersRouter.patch('/me', validate({ body: updateMeBodySchema }), updateMeHandler);
usersRouter.post('/me/onboarding', validate({ body: onboardingBodySchema }), onboardingHandler);
usersRouter.post('/me/deletion-request', deletionRequestHandler);

// Admin routers. RLS shows other users' profiles to platform admins only, and deleting accounts
// is platform-admin work, so both need `platform_admin`.

/** Mounted at `/admin/deletion-requests`. */
export const deletionRequestsAdminRouter = Router();

deletionRequestsAdminRouter.use(requireRole('platform_admin'));
deletionRequestsAdminRouter.get(
  '/',
  validate({ query: listDeletionRequestsQuerySchema }),
  listDeletionRequestsHandler,
);

/** Mounted at `/admin/users`. */
export const usersAdminRouter = Router();

usersAdminRouter.use(requireRole('platform_admin'));
usersAdminRouter.post('/:id/delete', validate({ params: userIdParamsSchema }), deleteUserHandler);
