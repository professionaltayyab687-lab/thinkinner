import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import {
  createCheckinHandler,
  deleteCheckinHandler,
  listCheckinsHandler,
} from './checkins.controller.js';
import {
  checkinIdParamsSchema,
  createCheckinBodySchema,
  listCheckinsQuerySchema,
} from './checkins.schemas.js';

/** Mounted on the authenticated router at `/me/checkins`. The caller's own check-ins. */
export const meCheckinsRouter = Router();

meCheckinsRouter.post('/', validate({ body: createCheckinBodySchema }), createCheckinHandler);
meCheckinsRouter.get('/', validate({ query: listCheckinsQuerySchema }), listCheckinsHandler);
meCheckinsRouter.delete('/:id', validate({ params: checkinIdParamsSchema }), deleteCheckinHandler);
