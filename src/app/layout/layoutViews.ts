import { LAYOUT } from '../../config/ui';
import { getTileBounds } from '../../shared/utils';
import { sendOverlayState } from '../sendOverlayState';
import { appState } from '../state';
import { applyZoom } from './applyZoom';
import { getGrid } from './getGrid';
import { getTileSize } from './getTileSize';

const { TAB_BAR_HEIGHT_PX } = LAYOUT;

export function layoutViews(): void {
  const { window, live, overlay, slots, focusedView, isSettingsOpen } = appState;

  if (!window || !live || !overlay) return;

  const { width: appWidth, height: appHeight } = window.getContentBounds();
  const grid = getGrid();
  const tile = getTileSize(appWidth, appHeight, grid);
  const isOverview = focusedView === 'overview';
  const isLive = focusedView === 'live';

  const focusedBounds = {
    x: 0,
    y: TAB_BAR_HEIGHT_PX,
    width: appWidth,
    height: appHeight - TAB_BAR_HEIGHT_PX,
  };

  live.setVisible(isLive);
  if (isLive) live.setBounds(focusedBounds);

  // See docs/decisions/app/hidden-views-keep-their-overview-size.md
  slots.forEach((slot, slotIndex) => {
    const { view } = slot;
    const isFocused = slotIndex === focusedView;

    view.setBounds(isFocused ? focusedBounds : getTileBounds(slotIndex, tile, grid.columns));
    view.setVisible(isFocused || isOverview);
    view.webContents.setAudioMuted(!isFocused);

    applyZoom(slot);
  });

  overlay.setBounds({
    x: 0,
    y: 0,
    width: appWidth,
    height: isOverview || isSettingsOpen ? appHeight : TAB_BAR_HEIGHT_PX,
  });

  sendOverlayState();
}
