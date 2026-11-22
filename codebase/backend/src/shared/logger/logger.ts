import { pino } from 'pino';
import { env } from '../../config/env.js';
import { serializeError } from './serializers.js';

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  '*.password',
  '*.token',
  '*.note',
  '*.content',
  '*.body',
];

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: { paths: REDACT_PATHS, remove: true },
  serializers: { err: serializeError },
  // pino-pretty is a dev dependency, so it must not be referenced outside development.
  ...(env.NODE_ENV === 'development' ? { transport: { target: 'pino-pretty' } } : {}),
});
