import { shell, WebContentsView } from 'electron';
import { GAME_URL } from '../../config/app';
import { APP_COLORS } from '../../config/ui';
import { getPartition } from '../accounts/getPartition';
import { applyZoom } from '../layout/applyZoom';
import { focusUnderMouse } from '../navigation/focusUnderMouse';
import { trackAltKey } from '../navigation/trackAltKey';
import { handleHotkey } from '../navigation/handleHotkey';
import { getPreloadFile } from '../paths';
import { sendOverlayState } from '../sendOverlayState';
import { liveUpdates } from '../services';
import type { Slot } from '../state';
import { closeDevToolsByHotkey } from './closeDevToolsByHotkey';

function createView(account: number): WebContentsView {
  const view = new WebContentsView({
    webPreferences: {
      partition: getPartition(account),
      preload: getPreloadFile('game'),
      backgroundThrottling: false,
      contextIsolation: true,
      sandbox: true,
      // Nothing here needs it, and it loads dictionaries into every page.
      spellcheck: false,
    },
  });

  view.setBackgroundColor(APP_COLORS.BACKGROUND);

  return view;
}

function openLinksInBrowser({ webContents }: WebContentsView): void {
  webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url);

    return { action: 'deny' };
  });
}

export function createGameView(account: number): Slot {
  const view = createView(account);

  const slot: Slot = {
    account,
    view,
    name: '',
    character: null,
  };

  openLinksInBrowser(view);

  view.webContents.on('did-navigate', () => {
    slot.name = '';
    slot.character = null;

    sendOverlayState();
    liveUpdates.scheduleUpdate();
  });

  // See docs/decisions/app/zoom-after-navigation.md
  view.webContents.on('did-finish-load', () => applyZoom(slot));
  view.webContents.on('before-input-event', handleHotkey);
  view.webContents.on('before-input-event', trackAltKey);
  view.webContents.on('before-mouse-event', (event, mouse) => focusUnderMouse(slot, event, mouse));
  closeDevToolsByHotkey(view.webContents);

  void view.webContents.loadURL(GAME_URL);

  return slot;
}
