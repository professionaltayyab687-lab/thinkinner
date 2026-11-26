import type { RequestHandler } from 'express';
import { sendList } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type { AuditLogDto, ListAuditLogsQuery } from './audit.schemas.js';
import { listAuditLogPage } from './audit.service.js';

export const listAuditLogsHandler: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  ListAuditLogsQuery
> = async (req, res) => {
  const { limit, cursor, ...filters } = req.query;
  const page = await listAuditLogPage(getRequestContext(req), filters, { limit, cursor });
  const data: AuditLogDto[] = page.items;
  sendList(res, data, { nextCursor: page.nextCursor, limit });
};
