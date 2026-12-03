import { LAYOUT } from '../../config/ui';
import { appState } from '../state';
import { getGrid } from './getGrid';

export function applyZoom(slotIndex: number): void {
  const slot = appState.slots[slotIndex];

  if (!slot) return;

  const isFocused = appState.focusedView === slotIndex;
  const zoom = isFocused ? LAYOUT.FULL_ZOOM : LAYOUT.FULL_ZOOM / getGrid().columns;
  const { webContents } = slot.view;

  if (webContents.getZoomFactor() !== zoom) webContents.setZoomFactor(zoom);
}
