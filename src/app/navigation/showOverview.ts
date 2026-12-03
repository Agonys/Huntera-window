import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

export function showOverview(): void {
  appState.focusedView = 'overview';
  layoutViews();
  appState.overlay?.webContents.focus();
}
