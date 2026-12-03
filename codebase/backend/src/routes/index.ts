import { Router } from 'express';
import { auditAdminRouter } from '../modules/audit/index.js';
import { authenticate, requireRole } from '../modules/auth/index.js';
import {
  bookingRequestsRouter,
  meBookingsRouter,
  meProfessionalRequestsRouter,
} from '../modules/bookings/index.js';
import { meCheckinsRouter } from '../modules/checkins/index.js';
import { consentRouter, ownConsentsRouter } from '../modules/consent/index.js';
import { lessonsAdminRouter, lessonsRouter, topicsRouter } from '../modules/content/index.js';
import { exercisesAdminRouter, exercisesRouter } from '../modules/exercises/index.js';
import {
  meAvailabilityRouter,
  meProfessionalProfileRouter,
  professionalsAdminRouter,
  professionalsRouter,
} from '../modules/professionals/index.js';
import { meProgressRouter } from '../modules/progress/index.js';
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

// Published catalogue (English only, D-019). Read with the anon client, so drafts never show.
publicRoutes.use('/topics', topicsRouter);
publicRoutes.use('/lessons', lessonsRouter);
publicRoutes.use('/exercises', exercisesRouter);
// Verified professionals only; read with the anon client.
publicRoutes.use('/professionals', professionalsRouter);

// Admin routes: platform admins and moderators; each router narrows the roles further.
const adminRoutes = Router();
adminRoutes.use(requireRole('platform_admin', 'moderator'));

adminRoutes.use('/audit-logs', auditAdminRouter);
adminRoutes.use('/deletion-requests', deletionRequestsAdminRouter);
adminRoutes.use('/exercises', exercisesAdminRouter);
adminRoutes.use('/lessons', lessonsAdminRouter);
adminRoutes.use('/professionals', professionalsAdminRouter);
adminRoutes.use('/users', usersAdminRouter);

// Authenticated routes: every request below needs a valid access token.
const authenticatedRoutes = Router();
authenticatedRoutes.use(authenticate);

authenticatedRoutes.use('/users', usersRouter);
authenticatedRoutes.use('/consent', consentRouter);
authenticatedRoutes.use('/me/consents', ownConsentsRouter);
authenticatedRoutes.use('/me/checkins', meCheckinsRouter);
authenticatedRoutes.use('/me/professional-profile', meProfessionalProfileRouter);
authenticatedRoutes.use('/me/availability', meAvailabilityRouter);
authenticatedRoutes.use('/me/bookings', meBookingsRouter);
authenticatedRoutes.use('/me/professional/requests', meProfessionalRequestsRouter);
authenticatedRoutes.use('/booking-requests', bookingRequestsRouter);
authenticatedRoutes.use('/me', meProgressRouter);
authenticatedRoutes.use('/admin', adminRoutes);

export const router = Router();
router.use(publicRoutes);
router.use(authenticatedRoutes);
