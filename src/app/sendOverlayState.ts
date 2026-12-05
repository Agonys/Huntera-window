import { app } from 'electron';
import { version } from '../../package.json';
import { CHANNELS } from '../shared/channels';
import type { OverlayState } from '../shared/types';
import { getGrid } from './layout/getGrid';
import { getTileSize } from './layout/getTileSize';
import { settings, updater } from './services';
import { appState } from './state';

const NO_CHARACTER = 'No character';

export function sendOverlayState(): void {
  const { window, overlay, slots, focusedView, modal, isOverviewLoading, openingSlot } = appState;

  if (!window || !overlay || overlay.webContents.isLoading()) return;

  const grid = getGrid();
  const { width, height } = window.getContentBounds();

  const state: OverlayState = {
    focusedView,
    slots: slots.map(({ name }, index) => ({
      index,
      title: name || NO_CHARACTER,
    })),
    grid,
    tile: getTileSize(width, height, grid),
    settings: settings.values,
    modal,
    isOverviewLoading,
    openingSlot,
    updateVersion: updater.readyVersion,
    updateActivity: updater.activity,
    updateResult: updater.result,
    // See docs/decisions/app/version-from-package-json.md
    appVersion: version,
    isInstalled: app.isPackaged,
  };

  overlay.webContents.send(CHANNELS.OVERLAY_STATE, state);
}
