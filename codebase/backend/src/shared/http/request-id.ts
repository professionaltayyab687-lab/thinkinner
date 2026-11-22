import type { Response } from 'express';

export const REQUEST_ID_HEADER = 'x-request-id';

export function getRequestId(res: Response): string | undefined {
  const value = res.getHeader(REQUEST_ID_HEADER);
  return typeof value === 'string' ? value : undefined;
}
