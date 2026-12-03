import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

/** The keyboard goes back to the view in front. */
export function closeSettings(): void {
  const { focusedView, live, overlay, slots } = appState;

  appState.isSettingsOpen = false;
  layoutViews();

  if (focusedView === 'overview') overlay?.webContents.focus();
  else if (focusedView === 'live') live?.webContents.focus();
  else slots[focusedView]?.view.webContents.focus();
}
