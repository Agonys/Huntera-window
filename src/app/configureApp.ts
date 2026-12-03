import path from 'node:path';
import { app } from 'electron';
import { APP } from '../config/app';

function pinDataFolder(): void {
  // See docs/decisions/app/data-folder.md
  if (app.commandLine.hasSwitch('user-data-dir')) return;

  app.setPath('userData', path.join(app.getPath('appData'), APP.DATA_FOLDER));
}

function enableDebugPort(): void {
  const debugPort = process.env.MULTIVIEW_DEBUG_PORT;

  if (debugPort) app.commandLine.appendSwitch('remote-debugging-port', debugPort);
}

export function configureApp(): void {
  pinDataFolder();
  enableDebugPort();
}
