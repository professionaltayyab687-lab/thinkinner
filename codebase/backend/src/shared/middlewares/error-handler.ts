import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError, InternalError, ValidationError } from '../errors/app-error.js';
import { getRequestId } from '../http/request-id.js';
import { logger } from '../logger/logger.js';
import { toErrorDetails } from '../validation/zod-details.js';

/** Body parser failures (malformed JSON, too large…) are http-errors marked `expose` with a 4xx status. */
function isRequestParsingError(err: unknown): boolean {
  // Thrown by the router for malformed percent-encoding in the path.
  if (err instanceof URIError) return true;

  return (
    err instanceof Error &&
    'expose' in err &&
    err.expose === true &&
    'status' in err &&
    typeof err.status === 'number' &&
    err.status >= 400 &&
    err.status < 500
  );
}

function isTooLarge(err: unknown): boolean {
  return err instanceof Error && 'type' in err && err.type === 'entity.too.large';
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof ZodError) return new ValidationError(undefined, toErrorDetails(err));
  if (isTooLarge(err)) return new ValidationError('The request body is too large');
  if (isRequestParsingError(err)) return new ValidationError('The request could not be read');
  return new InternalError(err);
}

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  const appError = toAppError(err);
  const requestId = getRequestId(res);

  if (appError.status >= 500) {
    // req.log is missing when the failure happened before request logging.
    const log = req.log ?? logger.child({ requestId });
    log.error({ err: appError.cause ?? appError }, 'request failed');
  }

  if (res.headersSent) {
    next(err);
    return;
  }

  res.status(appError.status).json({
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details ? { details: appError.details } : {}),
      requestId,
    },
  });
};
