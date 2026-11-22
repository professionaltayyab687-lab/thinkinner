import { rateLimit } from 'express-rate-limit';
import { RateLimitedError } from '../errors/app-error.js';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 300;

export const globalRateLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit: MAX_REQUESTS_PER_WINDOW,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new RateLimitedError());
  },
});
