import { ipcMain, type WebContents } from 'electron';
import { CHANNELS } from '../../shared/channels';
import { confirmUpdate } from '../confirmUpdate';
import { focusSlot } from '../navigation/focusSlot';
import { showLive } from '../navigation/showLive';
import { showOverview } from '../navigation/showOverview';
import { sendOverlayState } from '../sendOverlayState';
import { type IconStore, liveUpdates } from '../services';
import { appState, type Slot } from '../state';
import { handleDrop } from './handleDrop';
import { readTweaks } from './readTweaks';
import { toName } from './sanitize';
import { sanitizeCharacter } from './sanitizeCharacter';

function findSlot(sender: WebContents): Slot | undefined {
  return appState.slots.find(({ view }) => view.webContents === sender);
}

function registerGameHandlers(): void {
  ipcMain.on(CHANNELS.TWEAKS_SOURCE, (event) => {
    event.returnValue = findSlot(event.sender) ? readTweaks() : '';
  });

  ipcMain.on(CHANNELS.CHARACTER_NAME, (event, name: unknown) => {
    const slot = findSlot(event.sender);

    if (!slot || typeof name !== 'string') return;

    slot.name = toName(name);
    sendOverlayState();
  });

  ipcMain.on(CHANNELS.CHARACTER, (event, message: unknown) => {
    const slot = findSlot(event.sender);

    if (!slot) return;

    slot.character = sanitizeCharacter(message);
    liveUpdates.scheduleCharacters();
  });

  ipcMain.on(CHANNELS.DROP, (event, message: unknown) => {
    if (findSlot(event.sender)) handleDrop(message);
  });
}

function registerIconHandlers(iconStore: IconStore): void {
  ipcMain.handle(CHANNELS.NEEDS_ICON, (event, itemId: unknown) => {
    if (!findSlot(event.sender) || typeof itemId !== 'number') return false;

    return Number.isInteger(itemId) && !iconStore.has(itemId);
  });

  ipcMain.on(CHANNELS.ICON, (event, itemId: unknown, dataUrl: unknown) => {
    if (!findSlot(event.sender) || typeof itemId !== 'number' || !Number.isInteger(itemId)) return;

    const isNew = iconStore.add(itemId, dataUrl);

    if (isNew) liveUpdates.addIcon(itemId);
  });
}

function registerOverlayHandlers(): void {
  ipcMain.on(CHANNELS.FOCUS_SLOT, (_event, slotIndex: unknown) => focusSlot(slotIndex));
  ipcMain.on(CHANNELS.SHOW_LIVE, () => showLive());
  ipcMain.on(CHANNELS.SHOW_OVERVIEW, () => showOverview());

  ipcMain.on(CHANNELS.INSTALL_UPDATE, (event) => {
    if (event.sender === appState.overlay?.webContents) void confirmUpdate();
  });
}

export function registerIpcHandlers(iconStore: IconStore): void {
  registerGameHandlers();
  registerIconHandlers(iconStore);
  registerOverlayHandlers();
}
