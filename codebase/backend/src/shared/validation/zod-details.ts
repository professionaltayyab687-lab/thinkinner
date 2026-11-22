import type { ZodError } from 'zod';
import type { ErrorDetail } from '../errors/app-error.js';

export function toErrorDetails(error: ZodError): ErrorDetail[] {
  return error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}
