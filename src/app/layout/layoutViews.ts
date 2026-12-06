import { LAYOUT } from '../../config/ui';
import { getTileBounds } from '../../shared/utils';
import { sendOverlayState } from '../sendOverlayState';
import { appState } from '../state';
import { applyZoom } from './applyZoom';
import { getFocusedBounds } from './getFocusedBounds';
import { getGrid } from './getGrid';
import { getTileSize } from './getTileSize';
import { isInteractiveOverview } from './isInteractiveOverview';

const { TAB_BAR_HEIGHT_PX } = LAYOUT;

function raiseFocusedSlot(): void {
  const { window, slots, focusedView } = appState;

  if (!window || typeof focusedView !== 'number') return;

  const focusedSlot = slots[focusedView];

  if (!focusedSlot) return;

  // Topmost of the slots, still below Live and the overlay.
  window.contentView.addChildView(focusedSlot.view, slots.length - 1);
}

export function layoutViews(): void {
  const { window, live, overlay, slots, focusedView, modal, isOverviewLoading, openingSlot } =
    appState;

  if (!window || !live || !overlay) return;

  const { width: appWidth, height: appHeight } = window.getContentBounds();
  const grid = getGrid();
  const tile = getTileSize(appWidth, appHeight, grid);
  const isOverview = focusedView === 'overview';
  const isLive = focusedView === 'live';
  const isSlot = typeof focusedView === 'number';
  const isChangingSize = isOverviewLoading || openingSlot !== null;
  // See docs/decisions/app/interactive-overview.md
  const coversTiles = isOverview && (!isInteractiveOverview() || isChangingSize);

  const focusedBounds = getFocusedBounds();

  live.setVisible(isLive);
  if (isLive) live.setBounds(focusedBounds);

  raiseFocusedSlot();

  // See docs/decisions/app/stacked-game-views.md
  slots.forEach((slot, slotIndex) => {
    const { view } = slot;
    const isFocused = slotIndex === focusedView;

    view.setBounds(isOverview ? getTileBounds(slotIndex, tile, grid.columns) : focusedBounds);
    view.setVisible(isOverview || isSlot);
    view.webContents.setAudioMuted(!isFocused);

    applyZoom(slot);
  });

  overlay.setBounds({
    x: 0,
    y: 0,
    width: appWidth,
    height: coversTiles || modal ? appHeight : TAB_BAR_HEIGHT_PX,
  });

  sendOverlayState();
}
