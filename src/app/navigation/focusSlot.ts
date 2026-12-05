import { LAYOUT, OVERVIEW_LOADING } from '../../config/ui';
import { getFocusedBounds } from '../layout/getFocusedBounds';
import { layoutViews } from '../layout/layoutViews';
import { waitForFrames } from '../layout/waitForFrames';
import { waitForViewSize } from '../layout/waitForViewSize';
import { sendOverlayState } from '../sendOverlayState';
import { appState, type Slot } from '../state';
import { transitions } from './transitions';

const OVERLAY_PAINT_FRAMES = 2;
const BOTTOM = 0;

function showSlot(slotIndex: number, slot: Slot): void {
  appState.focusedView = slotIndex;
  appState.isOverviewLoading = false;
  appState.openingSlot = null;
  appState.modal = null;
  layoutViews();
  slot.view.webContents.focus();
}

/**
 * Grows the view to full size below the other tiles, with a spinner over its own tile.
 *
 * @see docs/decisions/app/stacked-game-views.md
 */
async function growBehindOverview(slotIndex: number, slot: Slot): Promise<void> {
  const { window, overlay } = appState;

  if (!window || !overlay) return;

  const transition = transitions.start();
  const { READY_FRAMES, TIMEOUT_MS } = OVERVIEW_LOADING;
  const { view } = slot;

  // Undoes an opening that a click on another tile cut short.
  layoutViews();
  appState.openingSlot = slotIndex;
  sendOverlayState();
  await waitForFrames(overlay.webContents, OVERLAY_PAINT_FRAMES, TIMEOUT_MS);

  if (!transitions.isCurrent(transition)) return;

  window.contentView.addChildView(view, BOTTOM);
  view.setBounds(getFocusedBounds());
  view.webContents.setZoomFactor(LAYOUT.FULL_ZOOM);
  await waitForViewSize(view, READY_FRAMES, TIMEOUT_MS);

  if (!transitions.isCurrent(transition)) return;

  showSlot(slotIndex, slot);
}

export async function focusSlot(slotIndex: unknown): Promise<void> {
  if (typeof slotIndex !== 'number') return;

  const slot = appState.slots[slotIndex];

  if (!slot) return;

  const isFromOverview = appState.focusedView === 'overview' && appState.slots.length > 1;

  if (isFromOverview && !appState.modal) {
    await growBehindOverview(slotIndex, slot);
    return;
  }

  transitions.start();
  showSlot(slotIndex, slot);
}
