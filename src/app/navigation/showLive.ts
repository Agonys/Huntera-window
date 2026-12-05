import { layoutViews } from '../layout/layoutViews';
import { liveUpdates } from '../services';
import { appState } from '../state';
import { transitions } from './transitions';

export function showLive(): void {
  transitions.start();
  appState.focusedView = 'live';
  appState.isOverviewLoading = false;
  appState.openingSlot = null;
  appState.modal = null;
  layoutViews();
  appState.live?.webContents.focus();
  liveUpdates.sendEverything();
}
