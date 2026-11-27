import type { Request, RequestHandler } from 'express';
import type { Role } from '../../shared/constants/roles.js';
import { ForbiddenError, UnauthenticatedError } from '../../shared/errors/app-error.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import { verifyAccessToken } from './auth.service.js';

const BEARER = /^Bearer ([\w.~+/=-]+)$/i;

/** Returns the token, `null` when no Authorization header is sent; throws on a malformed one. */
function readBearerToken(req: Request): string | null {
  const header = req.get('authorization');
  if (header === undefined) return null;

  const match = BEARER.exec(header.trim());
  if (!match?.[1]) throw new UnauthenticatedError();
  return match[1];
}

async function attachCaller(req: Request, token: string): Promise<void> {
  const { auth, db } = await verifyAccessToken(token);
  req.auth = auth;
  req.db = db;
}

/** Requires a valid Supabase access token; sets `req.auth` and `req.db`. 401 otherwise. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = readBearerToken(req);
  if (token === null) throw new UnauthenticatedError();
  await attachCaller(req, token);
  next();
};

/** Like `authenticate`, but lets anonymous requests through. A token that is sent must be valid. */
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const token = readBearerToken(req);
  if (token !== null) await attachCaller(req, token);
  next();
};

/** Allows the request when the caller holds at least one of `roles`. Use after `authenticate`. */
export function requireRole(...roles: [Role, ...Role[]]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) throw new UnauthenticatedError();
    if (!roles.some((role) => req.auth?.roles.includes(role))) throw new ForbiddenError();
    next();
  };
}

/**
 * Context for services. Throws 401 when the route was not behind `authenticate`. Takes only the
 * fields it reads, so handlers with parsed (typed) query or params can pass `req`.
 */
export function getRequestContext(req: Pick<Request, 'auth' | 'db'>): RequestContext {
  if (!req.auth || !req.db) throw new UnauthenticatedError();
  return { userId: req.auth.userId, roles: req.auth.roles, db: req.db };
}
