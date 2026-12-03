import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

export function openSettings(): void {
  appState.isSettingsOpen = true;
  layoutViews();
  appState.overlay?.webContents.focus();
}
