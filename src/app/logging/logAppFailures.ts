import { app } from 'electron';
import { logger } from '../services';

/** @see docs/decisions/app/crash-logs.md */
export function logAppFailures(): void {
  // Only watches: Electron still shows its error dialog.
  process.on('uncaughtExceptionMonitor', (error) => logger.crash('uncaught exception', error));

  process.on('unhandledRejection', (reason) => {
    logger.error('unhandled rejection', reason);
    console.error('unhandled rejection', reason);
  });

  app.on('child-process-gone', (_event, { type, reason, exitCode, name }) => {
    if (reason === 'clean-exit') return;

    logger.crash(`${name ?? type} process is gone`, { reason, exitCode });
  });
}
