import { pinoHttp } from 'pino-http';
import { logger } from '../logger/logger.js';
import { serializeError, serializeRequest, serializeResponse } from '../logger/serializers.js';

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => req.id,
  serializers: { req: serializeRequest, res: serializeResponse, err: serializeError },
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    return res.statusCode >= 400 ? 'warn' : 'info';
  },
});
