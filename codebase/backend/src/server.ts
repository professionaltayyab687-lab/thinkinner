import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './shared/logger/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(env.PORT, (error?: Error) => {
  if (error) {
    logger.fatal({ err: error }, 'API failed to start');
    process.exitCode = 1;
    return;
  }
  logger.info({ port: env.PORT }, 'API running');
});

let isShuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info({ signal }, 'shutting down');

  // Stops a stuck request from blocking the exit; unref so the timer itself doesn't.
  setTimeout(() => {
    logger.error('shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  server.close((error) => {
    if (error) {
      logger.error({ err: error }, 'error while closing the server');
      process.exitCode = 1;
    }
    logger.info('server closed');
    process.exit();
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
