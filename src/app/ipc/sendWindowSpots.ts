import { CHANNELS } from '../../shared/channels';
import { windowSpots } from '../services';
import { appState } from '../state';

/** Every game view opens the windows in the same places. */
export function sendWindowSpots(): void {
  for (const { view } of appState.slots) {
    view.webContents.send(CHANNELS.WINDOW_SPOTS, windowSpots.spots);
  }
}
