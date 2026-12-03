import { LAYOUT } from '../../config/ui';
import { appState, type Slot } from '../state';
import { getGrid } from './getGrid';

export function applyZoom(slot: Slot): void {
  const place = appState.slots.indexOf(slot);

  if (place === -1) return;

  const isFocused = appState.focusedView === place;
  const zoom = isFocused ? LAYOUT.FULL_ZOOM : LAYOUT.FULL_ZOOM / getGrid().columns;
  const { webContents } = slot.view;

  if (webContents.getZoomFactor() !== zoom) webContents.setZoomFactor(zoom);
}
