import { appState } from '../state';

export function toggleDevTools(): void {
  const { focusedView, overlay, live, slots } = appState;

  if (focusedView === 'overview') overlay?.webContents.toggleDevTools();
  else if (focusedView === 'live') live?.webContents.toggleDevTools();
  else slots[focusedView]?.view.webContents.toggleDevTools();
}
