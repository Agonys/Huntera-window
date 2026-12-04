import { getOpenAccounts } from '../layout/getOpenAccounts';
import { syncSlots } from '../layout/syncSlots';
import { sendOverlayState } from '../sendOverlayState';
import { settings } from '../services';
import { appState } from '../state';
import type { AppSettings } from '../../shared/types';
import { confirmClosingSlots } from './confirmClosingSlots';
import { sendGameViewSettings } from './sendGameViewSettings';

let isAsking = false;

export async function applySettings(newSettings: AppSettings): Promise<void> {
  if (isAsking) return;

  const openAccounts = getOpenAccounts(newSettings);
  const closingSlots = appState.slots.filter(({ account }) => !openAccounts.includes(account));

  isAsking = true;

  const isConfirmed = await confirmClosingSlots(closingSlots).finally(() => {
    isAsking = false;
  });

  if (!isConfirmed) {
    sendOverlayState();
    return;
  }

  // See docs/decisions/app/accounts-and-places.md
  settings.save({ ...newSettings, accountNames: settings.values.accountNames });
  syncSlots();
  sendGameViewSettings();
}
