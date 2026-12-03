import type { WebContents } from 'electron';
import { logger } from '../services';
import { getPageName } from './getPageName';

/** Chromium's code for a navigation replaced by another one. */
const ABORTED = -3;

export function logPageFailures(contents: WebContents): void {
  contents.on('render-process-gone', (_event, { reason, exitCode }) => {
    if (reason === 'clean-exit') return;

    logger.crash(`${getPageName(contents)}: the page's process is gone`, { reason, exitCode });
  });

  contents.on('unresponsive', () => logger.warn(`${getPageName(contents)} does not respond`));
  contents.on('responsive', () => logger.info(`${getPageName(contents)} responds again`));

  contents.on('preload-error', (_event, _file, error) => {
    logger.error(`${getPageName(contents)}: preload failed`, error);
  });

  contents.on('did-fail-load', (_event, code, description, url) => {
    if (code === ABORTED) return;

    logger.error(`${getPageName(contents)}: ${url} failed to load`, { code, description });
  });
}
