import { liveUpdates, settings } from '../services';
import { appState } from '../state';
import { createGameView } from '../views/createGameView';
import { getOpenAccounts } from './getOpenAccounts';
import { layoutViews } from './layoutViews';

const FIRST_SLOT = 0;

function openSlots(openAccounts: number[]): void {
  const { window, slots } = appState;

  for (const account of openAccounts) {
    const isOpen = slots.some((slot) => slot.account === account);

    if (!window || isOpen) continue;

    const slot = createGameView(account);

    // Below Live and the overlay.
    window.contentView.addChildView(slot.view, slots.length);
    slots.push(slot);
  }
}

function closeSlots(openAccounts: number[]): void {
  const { window, slots } = appState;
  const closingSlots = slots.filter(({ account }) => !openAccounts.includes(account));

  appState.slots = slots.filter((slot) => !closingSlots.includes(slot));

  for (const { view } of closingSlots) {
    window?.contentView.removeChildView(view);
    view.webContents.close();
  }
}

function sortSlots(openAccounts: number[]): void {
  appState.slots.sort(
    (first, second) => openAccounts.indexOf(first.account) - openAccounts.indexOf(second.account),
  );
}

function fixFocusedView(slotCount: number, wasSingle: boolean): void {
  const { focusedView } = appState;
  const isSingle = slotCount === 1;
  const isSlot = typeof focusedView === 'number';
  const isClosed = isSlot && focusedView >= slotCount;
  const hasOverviewAgain = isSlot && wasSingle;

  if (isSingle && focusedView !== 'live') appState.focusedView = FIRST_SLOT;
  else if (isClosed || hasOverviewAgain) appState.focusedView = 'overview';
}

/**
 * Opens, closes and orders the slots until they fit the settings.
 *
 * @see docs/decisions/app/layout-setting.md
 */
export function syncSlots(): void {
  const openAccounts = getOpenAccounts(settings.values);
  const wasSingle = appState.slots.length === 1;

  closeSlots(openAccounts);
  openSlots(openAccounts);
  sortSlots(openAccounts);
  fixFocusedView(openAccounts.length, wasSingle);

  layoutViews();
  liveUpdates.scheduleUpdate();
  liveUpdates.scheduleCharacters();
}
