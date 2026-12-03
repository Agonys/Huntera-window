import path from 'node:path';
import { app } from 'electron';
import { LOGS } from '../../config/logs';

/** @see docs/decisions/app/session-log.md */
export function getLogsFolder(): string {
  const isTestCopy = app.commandLine.hasSwitch('user-data-dir');
  const parent = app.isPackaged || isTestCopy ? app.getPath('userData') : app.getAppPath();

  return path.join(parent, LOGS.FOLDER);
}
