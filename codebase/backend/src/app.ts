import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { router } from './routes/index.js';
import { REQUEST_ID_HEADER } from './shared/http/request-id.js';
import { errorHandler } from './shared/middlewares/error-handler.js';
import { notFoundHandler } from './shared/middlewares/not-found-handler.js';
import { globalRateLimit } from './shared/middlewares/rate-limit.js';
import { requestId } from './shared/middlewares/request-id.js';
import { requestLogger } from './shared/middlewares/request-logger.js';

export const app = express();

app.use(requestId);
app.use(helmet());
app.use(
  cors({ origin: env.CORS_ORIGINS, credentials: true, exposedHeaders: [REQUEST_ID_HEADER] }),
);
app.use(express.json({ limit: '100kb' }));
app.use(requestLogger);
app.use(globalRateLimit);

app.use('/api/v1', router);

app.use(notFoundHandler);
app.use(errorHandler);
