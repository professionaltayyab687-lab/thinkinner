import type { Request, RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { type ErrorDetail, ValidationError } from '../errors/app-error.js';
import { toErrorDetails } from '../validation/zod-details.js';

type Schemas<Params, Query, Body> = {
  params?: ZodType<Params>;
  query?: ZodType<Query>;
  body?: ZodType<Body>;
};

/**
 * Validates request parts and replaces them with the parsed values. The returned handler carries
 * the parsed types, so controllers can be typed as `RequestHandler<Params, unknown, Body, Query>`.
 */
export function validate<Params = Request['params'], Query = Request['query'], Body = unknown>(
  schemas: Schemas<Params, Query, Body>,
): RequestHandler<Params, unknown, Body, Query> {
  return (req, _res, next) => {
    const parts: ['params' | 'query' | 'body', ZodType | undefined][] = [
      ['params', schemas.params],
      ['query', schemas.query],
      ['body', schemas.body],
    ];
    const details: ErrorDetail[] = [];

    for (const [part, schema] of parts) {
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (result.success) {
        // Express 5 defines req.query as a getter, so plain assignment would not replace it.
        Object.defineProperty(req, part, {
          value: result.data,
          configurable: true,
          enumerable: true,
          writable: true,
        });
      } else {
        details.push(...toErrorDetails(result.error));
      }
    }

    if (details.length > 0) throw new ValidationError(undefined, details);
    next();
  };
}
