import { Router } from 'express';
import { auditAdminRouter } from '../modules/audit/index.js';
import { authenticate, requireRole } from '../modules/auth/index.js';
import { consentRouter, ownConsentsRouter } from '../modules/consent/index.js';
import {
  deletionRequestsAdminRouter,
  usersAdminRouter,
  usersRouter,
} from '../modules/users/index.js';
import { sendData } from '../shared/http/responses.js';

// Public routes: no token needed. Mounted first so they never reach `authenticate`.
const publicRoutes = Router();

publicRoutes.get('/health', (_req, res) => {
  sendData(res, { status: 'ok', time: new Date().toISOString() });
});

// Admin routes: platform admins and moderators; each router narrows the roles further.
const adminRoutes = Router();
adminRoutes.use(requireRole('platform_admin', 'moderator'));

adminRoutes.use('/audit-logs', auditAdminRouter);
adminRoutes.use('/deletion-requests', deletionRequestsAdminRouter);
adminRoutes.use('/users', usersAdminRouter);

// Authenticated routes: every request below needs a valid access token.
const authenticatedRoutes = Router();
authenticatedRoutes.use(authenticate);

authenticatedRoutes.use('/users', usersRouter);
authenticatedRoutes.use('/consent', consentRouter);
authenticatedRoutes.use('/me/consents', ownConsentsRouter);
authenticatedRoutes.use('/admin', adminRoutes);

export const router = Router();
router.use(publicRoutes);
router.use(authenticatedRoutes);
