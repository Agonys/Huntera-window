import path from 'node:path';
import { app } from 'electron';
import { APP } from '../config/app';

const DEBUG_SWITCHES = ['remote-debugging-port', 'remote-debugging-pipe'];

function pinDataFolder(): void {
  // See docs/decisions/app/data-folder.md
  if (app.commandLine.hasSwitch('user-data-dir')) return;

  app.setPath('userData', path.join(app.getPath('appData'), APP.DATA_FOLDER));
}

function configureDebugging(): void {
  // See docs/decisions/app/packaged-app.md
  if (app.isPackaged) {
    DEBUG_SWITCHES.forEach((name) => app.commandLine.removeSwitch(name));
    return;
  }

  const debugPort = process.env.MULTIVIEW_DEBUG_PORT;

  if (debugPort) app.commandLine.appendSwitch('remote-debugging-port', debugPort);
}

/** @see docs/decisions/app/low-memory.md */
function saveMemory(): void {
  app.commandLine.appendSwitch('enable-low-end-device-mode');
}

export function configureApp(): void {
  pinDataFolder();
  configureDebugging();
  saveMemory();
}
