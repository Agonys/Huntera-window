import type { WebContents } from 'electron';
import { appState } from '../state';

/** "slot 1", "live" or "overlay". */
export function getPageName(contents: WebContents): string {
  const { live, overlay, slots } = appState;

  if (contents === live?.webContents) return 'live';
  if (contents === overlay?.webContents) return 'overlay';

  const slotIndex = slots.findIndex(({ view }) => view.webContents === contents);

  return slotIndex === -1 ? 'page' : `slot ${slotIndex + 1}`;
}
