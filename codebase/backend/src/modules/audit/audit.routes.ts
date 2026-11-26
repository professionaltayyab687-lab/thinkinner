import { Router } from 'express';
import { validate } from '../../shared/middlewares/validate.js';
import { requireRole } from '../auth/index.js';
import { listAuditLogsHandler } from './audit.controller.js';
import { listAuditLogsQuerySchema } from './audit.schemas.js';

/** Mounted at `/admin/audit-logs`. RLS lets only platform admins read audit entries. */
export const auditAdminRouter = Router();

auditAdminRouter.use(requireRole('platform_admin'));
auditAdminRouter.get('/', validate({ query: listAuditLogsQuerySchema }), listAuditLogsHandler);
