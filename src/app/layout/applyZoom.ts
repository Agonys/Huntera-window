import { LAYOUT } from '../../config/ui';
import { appState, type Slot } from '../state';
import { getGrid } from './getGrid';

export function applyZoom(slot: Slot): void {
  const place = appState.slots.indexOf(slot);

  if (place === -1) return;

  const isOverview = appState.focusedView === 'overview';
  const zoom = isOverview ? LAYOUT.FULL_ZOOM / getGrid().columns : LAYOUT.FULL_ZOOM;
  const { webContents } = slot.view;

  if (webContents.getZoomFactor() !== zoom) webContents.setZoomFactor(zoom);
}
