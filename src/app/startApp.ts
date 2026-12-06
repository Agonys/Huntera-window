import path from 'node:path';
import { app } from 'electron';
import { APP } from '../config/app';
import { createWindow } from './createWindow';
import { registerIpcHandlers } from './ipc/registerIpcHandlers';
import { serveItemIcons } from './ipc/serveItemIcons';
import { layoutViews } from './layout/layoutViews';
import { sendOverlayState } from './sendOverlayState';
import { IconStore, lootPresets, settings, updater, windowSpots } from './services';
import { showWhatsNew } from './showWhatsNew';

export function startApp(): void {
  const iconStore = new IconStore(path.join(app.getPath('userData'), APP.ICON_DATABASE));

  settings.load(path.join(app.getPath('userData'), APP.SETTINGS_FILE));
  lootPresets.load(path.join(app.getPath('userData'), APP.LOOT_PRESETS_FILE));
  windowSpots.load(path.join(app.getPath('userData'), APP.WINDOW_SPOTS_FILE));

  serveItemIcons(iconStore);
  createWindow();
  registerIpcHandlers(iconStore);
  layoutViews();
  showWhatsNew(path.join(app.getPath('userData'), APP.LAST_VERSION_FILE));
  updater.start(sendOverlayState);
}
