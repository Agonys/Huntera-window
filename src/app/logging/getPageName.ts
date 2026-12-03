import type { WebContents } from 'electron';
import { appState } from '../state';

/** "slot 1", "live" or "overlay". */
export function getPageName(contents: WebContents): string {
  const { live, overlay, slots } = appState;

  if (contents === live?.webContents) return 'live';
  if (contents === overlay?.webContents) return 'overlay';

  const slot = slots.find(({ view }) => view.webContents === contents);

  return slot ? `slot ${slot.account + 1}` : 'page';
}
