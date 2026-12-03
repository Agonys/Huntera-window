import { liveUpdates, settings } from '../services';
import { appState } from '../state';
import { createGameView } from '../views/createGameView';
import { getSlotCount } from './getSlotCount';
import { layoutViews } from './layoutViews';

const FIRST_SLOT = 0;

function openSlots(slotCount: number): void {
  const { window, slots } = appState;

  while (window && slots.length < slotCount) {
    const slotIndex = slots.length;
    const slot = createGameView(slotIndex);

    slots.push(slot);
    // At its own index, so it stays below Live and the overlay.
    window.contentView.addChildView(slot.view, slotIndex);
  }
}

function closeSlots(slotCount: number): void {
  const { window, slots } = appState;

  for (const { view } of slots.splice(slotCount)) {
    window?.contentView.removeChildView(view);
    view.webContents.close();
  }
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
 * Opens and closes slots until they fit the layout.
 *
 * @see docs/decisions/app/layout-setting.md
 */
export function syncSlots(): void {
  const slotCount = getSlotCount(settings.values.layout);
  const wasSingle = appState.slots.length === 1;

  closeSlots(slotCount);
  openSlots(slotCount);
  fixFocusedView(slotCount, wasSingle);

  layoutViews();
  liveUpdates.scheduleUpdate();
  liveUpdates.scheduleCharacters();
}
