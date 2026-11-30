import { ERROR_CODES, type ErrorCode } from './error-codes.js';

export type ErrorDetail = { path: string; message: string };

type AppErrorOptions = {
  status: number;
  code: ErrorCode;
  message: string;
  details?: ErrorDetail[];
  /** Original error. Logged on the server, never sent to the client. */
  cause?: unknown;
};

/** `message` and `details` are sent to the client: no SQL, stack traces or internal ids. */
export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: ErrorDetail[] | undefined;

  constructor({ status, code, message, details, cause }: AppErrorOptions) {
    super(message, { cause });
    this.name = new.target.name;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'The request is not valid', details: ErrorDetail[] = []) {
    super({ status: 400, code: ERROR_CODES.validation, message, details });
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message = 'Sign in to continue') {
    super({ status: 401, code: ERROR_CODES.unauthenticated, message });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You are not allowed to do this') {
    super({ status: 403, code: ERROR_CODES.forbidden, message });
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super({ status: 404, code: ERROR_CODES.notFound, message });
  }
}

export class ConflictError extends AppError {
  constructor(message = 'This conflicts with the current state') {
    super({ status: 409, code: ERROR_CODES.conflict, message });
  }
}

export class UnprocessableError extends AppError {
  constructor(message = 'This action is not possible') {
    super({ status: 422, code: ERROR_CODES.unprocessable, message });
  }
}

export class RateLimitedError extends AppError {
  constructor(message = 'Too many requests. Try again later') {
    super({ status: 429, code: ERROR_CODES.rateLimited, message });
  }
}

export class InternalError extends AppError {
  constructor(cause?: unknown) {
    super({ status: 500, code: ERROR_CODES.internal, message: 'Something went wrong', cause });
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'This service is temporarily unavailable', cause?: unknown) {
    super({ status: 503, code: ERROR_CODES.serviceUnavailable, message, cause });
  }
}

/** 422 for actions that need the caller's current consent to the required documents first. */
export class ConsentRequiredError extends AppError {
  constructor(message = 'Accept the current terms and privacy policy first') {
    super({ status: 422, code: ERROR_CODES.consentRequired, message });
  }
}

/** 422 when the caller tries to save a private entry without having turned saving on. */
export class PrivateEntriesDisabledError extends AppError {
  constructor(message = 'Turn on saving private notes in Settings first') {
    super({ status: 422, code: ERROR_CODES.privateEntriesDisabled, message });
  }
}
