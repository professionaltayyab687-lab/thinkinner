import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import {
  getOwnConsentsHandler,
  listVersionsHandler,
  recordConsentHandler,
} from './consent.controller.js';
import { recordConsentBodySchema } from './consent.schemas.js';

/** Mounted on the authenticated router at `/consent`. */
export const consentRouter = Router();

consentRouter.get('/versions', listVersionsHandler);

/** Mounted on the authenticated router at `/me/consents`. */
export const ownConsentsRouter = Router();

ownConsentsRouter.get('/', getOwnConsentsHandler);
ownConsentsRouter.post('/', validate({ body: recordConsentBodySchema }), recordConsentHandler);
