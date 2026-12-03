import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

export function focusSlot(slotIndex: unknown): void {
  if (typeof slotIndex !== 'number') return;

  const slot = appState.slots[slotIndex];

  if (!slot) return;

  appState.focusedView = slotIndex;
  appState.isSettingsOpen = false;
  layoutViews();
  slot.view.webContents.focus();
}
