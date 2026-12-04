import { CHANNELS } from '../../shared/channels';
import { settings } from '../services';
import { appState } from '../state';

/** The tweaks in every game view apply them at once. */
export function sendGameViewSettings(): void {
  for (const { view } of appState.slots) {
    view.webContents.send(CHANNELS.GAME_VIEW_SETTINGS, settings.values.gameViews);
  }
}
