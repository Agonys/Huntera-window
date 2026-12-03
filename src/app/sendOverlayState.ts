import { CHANNELS } from '../shared/channels';
import type { OverlayState } from '../shared/types';
import { getGrid } from './layout/getGrid';
import { getTileSize } from './layout/getTileSize';
import { settings, updater } from './services';
import { appState } from './state';

const GAME_NAME = 'Huntera';

export function sendOverlayState(): void {
  const { window, overlay, slots, focusedView, isSettingsOpen } = appState;

  if (!window || !overlay || overlay.webContents.isLoading()) return;

  const grid = getGrid();
  const { width, height } = window.getContentBounds();

  const state: OverlayState = {
    focusedView,
    slots: slots.map(({ name }, index) => ({
      index,
      title: name ? `${GAME_NAME} - ${name}` : GAME_NAME,
    })),
    grid,
    tile: getTileSize(width, height, grid),
    settings: settings.values,
    isSettingsOpen,
    updateVersion: updater.readyVersion,
  };

  overlay.webContents.send(CHANNELS.OVERLAY_STATE, state);
}
