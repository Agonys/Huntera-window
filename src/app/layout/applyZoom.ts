import { LAYOUT } from '../../config/ui';
import { appState } from '../state';

export function applyZoom(slotIndex: number): void {
  const isFocused = appState.focusedView === slotIndex;
  const zoom = isFocused ? LAYOUT.FULL_ZOOM : LAYOUT.OVERVIEW_ZOOM;
  const { webContents } = appState.slots[slotIndex].view;

  if (webContents.getZoomFactor() !== zoom) webContents.setZoomFactor(zoom);
}
