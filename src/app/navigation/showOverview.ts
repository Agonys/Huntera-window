import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';
import { focusSlot } from './focusSlot';

const FIRST_SLOT = 0;

export function showOverview(): void {
  const hasOneSlot = appState.slots.length === 1;

  if (hasOneSlot) {
    focusSlot(FIRST_SLOT);
    return;
  }

  appState.focusedView = 'overview';
  appState.isSettingsOpen = false;
  layoutViews();
  appState.overlay?.webContents.focus();
}
