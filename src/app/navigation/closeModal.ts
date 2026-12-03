import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

/** The keyboard goes back to the view in front. */
export function closeModal(): void {
  const { focusedView, live, overlay, slots } = appState;

  appState.modal = null;
  layoutViews();

  if (focusedView === 'overview') overlay?.webContents.focus();
  else if (focusedView === 'live') live?.webContents.focus();
  else slots[focusedView]?.view.webContents.focus();
}
