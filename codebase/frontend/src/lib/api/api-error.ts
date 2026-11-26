/** Codes from `docs/engineering/api-conventions.md`, plus client-side ones. */
export const API_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'UNPROCESSABLE',
  'CONSENT_REQUIRED',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
  'SERVICE_UNAVAILABLE',
  /** The request never reached the API (offline, DNS, CORS, aborted). */
  'NETWORK_ERROR',
  /** The API answered with something that is not a valid envelope. */
  'INVALID_RESPONSE',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiErrorDetail = { path: string; message: string };

export function toApiErrorCode(value: string): ApiErrorCode {
  const known: readonly string[] = API_ERROR_CODES;
  return known.includes(value) ? (value as ApiErrorCode) : 'INTERNAL_ERROR';
}

/** Thrown by `apiFetch` for every failed call. `message` is for logs; show users i18n text per `code`. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly requestId: string | undefined;
  readonly details: ApiErrorDetail[];

  constructor(params: {
    code: ApiErrorCode;
    status: number;
    message: string;
    requestId?: string | undefined;
    details?: ApiErrorDetail[] | undefined;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.code = params.code;
    this.status = params.status;
    this.requestId = params.requestId;
    this.details = params.details ?? [];
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
