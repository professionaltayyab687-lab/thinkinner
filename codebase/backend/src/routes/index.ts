import { Router } from 'express';
import { authenticate } from '../modules/auth/index.js';
import { usersRouter } from '../modules/users/index.js';
import { sendData } from '../shared/http/responses.js';

// Public routes: no token needed. Mounted first so they never reach `authenticate`.
const publicRoutes = Router();

publicRoutes.get('/health', (_req, res) => {
  sendData(res, { status: 'ok', time: new Date().toISOString() });
});

// Authenticated routes: every request below needs a valid access token.
const authenticatedRoutes = Router();
authenticatedRoutes.use(authenticate);

authenticatedRoutes.use('/users', usersRouter);

export const router = Router();
router.use(publicRoutes);
router.use(authenticatedRoutes);
