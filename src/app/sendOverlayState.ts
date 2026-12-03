import { CHANNELS } from '../shared/channels';
import type { OverlayState } from '../shared/types';
import { getTileSize } from './layout/getTileSize';
import { updater } from './services';
import { appState } from './state';

const GAME_NAME = 'Huntera';

export function sendOverlayState(): void {
  const { window, overlay, slots, focusedView } = appState;

  if (!window || !overlay || overlay.webContents.isLoading()) return;

  const { width, height } = window.getContentBounds();

  const state: OverlayState = {
    focusedView,
    slots: slots.map(({ name }, index) => ({
      index,
      title: name ? `${GAME_NAME} - ${name}` : GAME_NAME,
    })),
    tile: getTileSize(width, height),
    updateVersion: updater.readyVersion,
  };

  overlay.webContents.send(CHANNELS.OVERLAY_STATE, state);
}
