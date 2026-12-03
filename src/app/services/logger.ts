import { formatLogDetails } from '../../shared/utils';
import { removeUrlParameters } from '../utils';
import { LogFile, type LogLevel } from './LogFile';

const APP_SOURCE = 'app';

let logFile: LogFile | null = null;

function write(level: LogLevel, source: string, details: unknown[]): void {
  logFile?.write(level, source, removeUrlParameters(formatLogDetails(details)));
}

/** Writes to logs/recent.log. */
export const logger = {
  open(folder: string): void {
    logFile = new LogFile(folder);
    logFile.open();
  },

  close: () => logFile?.close(),
  debug: () => undefined,

  info: (...details: unknown[]) => write('info', APP_SOURCE, details),
  warn: (...details: unknown[]) => write('warning', APP_SOURCE, details),
  error: (...details: unknown[]) => write('error', APP_SOURCE, details),

  crash(...details: unknown[]): void {
    logFile?.markCrashed();
    write('error', APP_SOURCE, details);
  },

  /** For messages of a page. */
  page: (level: LogLevel, source: string, message: string) => write(level, source, [message]),
};
