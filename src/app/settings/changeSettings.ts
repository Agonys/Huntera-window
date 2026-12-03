import { syncSlots } from '../layout/syncSlots';
import { getSlotCount } from '../layout/getSlotCount';
import { sendOverlayState } from '../sendOverlayState';
import { settings } from '../services';
import { appState } from '../state';
import { sanitizeSettings } from '../utils';
import { confirmClosingSlots } from './confirmClosingSlots';

let isAsking = false;

export async function changeSettings(change: unknown): Promise<void> {
  if (isAsking) return;

  const newSettings = sanitizeSettings(change, settings.values);
  const closingSlots = appState.slots.slice(getSlotCount(newSettings.layout));

  isAsking = true;
  const isConfirmed = await confirmClosingSlots(closingSlots).finally(() => (isAsking = false));

  if (!isConfirmed) {
    sendOverlayState();
    return;
  }

  settings.save(newSettings);
  syncSlots();
}
