import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import { REQUEST_ID_HEADER } from '../http/request-id.js';

// Incoming ids end up in logs and responses, so only short, plain values are accepted.
const SAFE_REQUEST_ID = /^[\w-]{1,64}$/;

/** Mounted first, so responses sent before request logging (e.g. malformed JSON) have an id too. */
export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.get(REQUEST_ID_HEADER);
  const id = incoming && SAFE_REQUEST_ID.test(incoming) ? incoming : randomUUID();
  req.id = id;
  res.setHeader(REQUEST_ID_HEADER, id);
  next();
};
