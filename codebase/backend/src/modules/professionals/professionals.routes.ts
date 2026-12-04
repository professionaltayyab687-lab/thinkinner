import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import {
  adminGetProfessionalHandler,
  adminListProfessionalsHandler,
  createSlotHandler,
  deleteSlotHandler,
  getOwnProfileHandler,
  getProfessionalHandler,
  inviteProfessionalHandler,
  listAvailabilityHandler,
  listProfessionalsHandler,
  pendingProfessionalCountHandler,
  reviewProfessionalHandler,
  submitOwnProfileHandler,
  updateOwnProfileHandler,
} from './professionals.controller.js';
import {
  adminListProfessionalsQuerySchema,
  createSlotBodySchema,
  idParamsSchema,
  inviteProfessionalBodySchema,
  listAvailabilityQuerySchema,
  listProfessionalsQuerySchema,
  updateProfessionalProfileBodySchema,
  verificationActionBodySchema,
  verificationActionParamsSchema,
} from './professionals.schemas.js';

/** Mounted on the public router at `/professionals`. Verified profiles only. */
export const professionalsRouter = Router();

professionalsRouter.get(
  '/',
  validate({ query: listProfessionalsQuerySchema }),
  listProfessionalsHandler,
);
professionalsRouter.get('/:id', validate({ params: idParamsSchema }), getProfessionalHandler);

/** Mounted on the authenticated router at `/me/professional-profile`. */
export const meProfessionalProfileRouter = Router();

meProfessionalProfileRouter.use(requireRole('professional'));
meProfessionalProfileRouter.get('/', getOwnProfileHandler);
meProfessionalProfileRouter.patch(
  '/',
  validate({ body: updateProfessionalProfileBodySchema }),
  updateOwnProfileHandler,
);
meProfessionalProfileRouter.post('/submit', submitOwnProfileHandler);

/** Mounted on the authenticated router at `/me/availability`. */
export const meAvailabilityRouter = Router();

meAvailabilityRouter.use(requireRole('professional'));
meAvailabilityRouter.get('/', validate({ query: listAvailabilityQuerySchema }), listAvailabilityHandler);
meAvailabilityRouter.post('/', validate({ body: createSlotBodySchema }), createSlotHandler);
meAvailabilityRouter.delete('/:id', validate({ params: idParamsSchema }), deleteSlotHandler);

/** Mounted at `/admin/professionals`. Verification is platform-admin work (RLS agrees). */
export const professionalsAdminRouter = Router();

professionalsAdminRouter.use(requireRole('platform_admin'));
professionalsAdminRouter.get(
  '/',
  validate({ query: adminListProfessionalsQuerySchema }),
  adminListProfessionalsHandler,
);
// Before '/:id', so the literal path is not read as an id.
professionalsAdminRouter.get('/pending-count', pendingProfessionalCountHandler);
professionalsAdminRouter.get(
  '/:id',
  validate({ params: idParamsSchema }),
  adminGetProfessionalHandler,
);
professionalsAdminRouter.post(
  '/invite',
  validate({ body: inviteProfessionalBodySchema }),
  inviteProfessionalHandler,
);
professionalsAdminRouter.post(
  '/:id/:action',
  validate({ params: verificationActionParamsSchema, body: verificationActionBodySchema }),
  reviewProfessionalHandler,
);
