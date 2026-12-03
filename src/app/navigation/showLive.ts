import { layoutViews } from '../layout/layoutViews';
import { liveUpdates } from '../services';
import { appState } from '../state';

export function showLive(): void {
  appState.focusedView = 'live';
  appState.isSettingsOpen = false;
  layoutViews();
  appState.live?.webContents.focus();
  liveUpdates.sendEverything();
}
