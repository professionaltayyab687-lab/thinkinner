import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { getMeHandler, updateMeHandler } from './users.controller.js';
import { updateMeBodySchema } from './users.schemas.js';

/** Mounted on the authenticated router at `/users`. */
export const usersRouter = Router();

usersRouter.get('/me', getMeHandler);
usersRouter.patch('/me', validate({ body: updateMeBodySchema }), updateMeHandler);
