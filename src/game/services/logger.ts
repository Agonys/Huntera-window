import { LOG_PREFIXES } from '../../config/logs';
import { formatLogDetails } from '../../shared/utils';

type LogMethod = (...details: unknown[]) => void;

/**
 * Text only: the app copies the console into logs/recent.log.
 *
 * @see docs/decisions/app/session-log.md
 */
function createLogMethod(write: (text: string) => void): LogMethod {
  return (...details) => write(`${LOG_PREFIXES.TWEAKS} ${formatLogDetails(details)}`);
}

export const logger = {
  info: createLogMethod((text) => console.log(text)),
  warn: createLogMethod((text) => console.warn(text)),
  error: createLogMethod((text) => console.error(text)),
};
