import { CHANNELS } from '../../shared/channels';
import { lootPresets } from '../services';
import { appState } from '../state';

/** Every game view shows the same list. */
export function sendLootPresets(): void {
  for (const { view } of appState.slots) {
    view.webContents.send(CHANNELS.LOOT_PRESETS, lootPresets.presets);
  }
}
