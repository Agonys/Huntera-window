import { app } from 'electron';
import { logger } from '../services';
import { getLogsFolder } from './getLogsFolder';
import { logAppFailures } from './logAppFailures';
import { logPageFailures } from './logPageFailures';
import { logPageMessages } from './logPageMessages';

/** Call it after the single-instance check: opening clears the previous log. */
export function startLogging(): void {
  logger.open(getLogsFolder());

  logger.info('session started', {
    app: app.getVersion(),
    electron: process.versions.electron,
    platform: `${process.platform} ${process.arch}`,
  });

  logAppFailures();

  app.on('web-contents-created', (_event, contents) => {
    logPageMessages(contents);
    logPageFailures(contents);
  });

  app.on('will-quit', () => logger.close());
}
