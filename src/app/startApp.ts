import path from 'node:path';
import { app } from 'electron';
import { APP } from '../config/app';
import { createWindow } from './createWindow';
import { registerIpcHandlers } from './ipc/registerIpcHandlers';
import { serveItemIcons } from './ipc/serveItemIcons';
import { layoutViews } from './layout/layoutViews';
import { sendOverlayState } from './sendOverlayState';
import { IconStore, settings, updater } from './services';

export function startApp(): void {
  const iconStore = new IconStore(path.join(app.getPath('userData'), APP.ICON_DATABASE));

  settings.load(path.join(app.getPath('userData'), APP.SETTINGS_FILE));

  serveItemIcons(iconStore);
  createWindow();
  registerIpcHandlers(iconStore);
  layoutViews();
  updater.start(sendOverlayState);
}
