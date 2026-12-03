import type { WebContents } from 'electron';
import { LOG_PREFIXES } from '../../config/logs';
import { logger } from '../services';
import { getPageName } from './getPageName';

const OWN_PREFIXES = Object.values(LOG_PREFIXES);

function isOurs(message: string): boolean {
  return OWN_PREFIXES.some((prefix) => message.startsWith(prefix));
}

/**
 * Our own console messages, and the warnings and errors of the page.
 *
 * @see docs/decisions/app/session-log.md
 */
export function logPageMessages(contents: WebContents): void {
  contents.on('console-message', ({ level, message, sourceId, lineNumber, frame }) => {
    const isEmbedded = frame !== contents.mainFrame;

    if (isEmbedded) return;

    const isProblem = level === 'warning' || level === 'error';

    if (isOurs(message)) {
      logger.page(isProblem ? level : 'info', getPageName(contents), message);
      return;
    }

    if (!isProblem) return;

    const place = sourceId ? ` (${sourceId}:${lineNumber})` : '';

    logger.page(level, getPageName(contents), message + place);
  });
}
