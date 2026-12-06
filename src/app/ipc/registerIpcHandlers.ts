import { app, ipcMain, type WebContents } from 'electron';
import { CHANNELS } from '../../shared/channels';
import { rememberName } from '../accounts/rememberName';
import { showAccountMenu } from '../accounts/showAccountMenu';
import { swapPlaces } from '../accounts/swapPlaces';
import { confirmUpdate } from '../confirmUpdate';
import { focusSlot } from '../navigation/focusSlot';
import { showLive } from '../navigation/showLive';
import { showOverview } from '../navigation/showOverview';
import { changeSettings } from '../settings/changeSettings';
import { closeModal } from '../navigation/closeModal';
import { openModal } from '../navigation/openModal';
import { sendOverlayState } from '../sendOverlayState';
import {
  type IconStore,
  liveUpdates,
  lootPresets,
  settings,
  updater,
  windowSpots,
} from '../services';
import { appState, type Slot } from '../state';
import { handleDrop } from './handleDrop';
import { readTweaks } from './readTweaks';
import { toName } from './sanitize';
import { sanitizeCharacter } from './sanitizeCharacter';
import { sanitizeNewLootPreset } from './sanitizeLootPreset';
import { sendLootPresets } from './sendLootPresets';
import { isWindowName, sanitizeWindowSpot } from './sanitizeWindowSpot';
import { sendWindowSpots } from './sendWindowSpots';

function findSlot(sender: WebContents): Slot | undefined {
  return appState.slots.find(({ view }) => view.webContents === sender);
}

function isOverlay(sender: WebContents): boolean {
  return sender === appState.overlay?.webContents;
}

function registerGameHandlers(): void {
  ipcMain.on(CHANNELS.TWEAKS_SOURCE, (event) => {
    event.returnValue = findSlot(event.sender) ? readTweaks() : '';
  });

  ipcMain.on(CHANNELS.CHARACTER_NAME, (event, name: unknown) => {
    const slot = findSlot(event.sender);

    if (!slot || typeof name !== 'string') return;

    slot.name = toName(name);
    rememberName(slot.account, slot.name);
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

  ipcMain.handle(CHANNELS.GET_GAME_VIEW_SETTINGS, (event) =>
    findSlot(event.sender) ? settings.values.gameViews : null,
  );
}

function registerLootPresetHandlers(): void {
  ipcMain.handle(CHANNELS.GET_LOOT_PRESETS, (event) =>
    findSlot(event.sender) ? lootPresets.presets : [],
  );

  // The name main knows for the view comes first; it is empty for a moment after a reload.
  ipcMain.handle(CHANNELS.SAVE_LOOT_PRESET, (event, message: unknown) => {
    const slot = findSlot(event.sender);
    const preset = sanitizeNewLootPreset(message);

    if (!slot || !preset) return false;

    lootPresets.save({ ...preset, character: slot.name || preset.character || 'Unknown' });
    sendLootPresets();
    return true;
  });

  ipcMain.on(CHANNELS.DELETE_LOOT_PRESET, (event, id: unknown) => {
    if (findSlot(event.sender) && lootPresets.delete(id)) sendLootPresets();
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

  ipcMain.on(CHANNELS.OPEN_MODAL, (_event, name: unknown) => openModal(name));
  ipcMain.on(CHANNELS.CLOSE_MODAL, () => closeModal());

  ipcMain.on(CHANNELS.CHANGE_SETTINGS, (event, change: unknown) => {
    if (isOverlay(event.sender)) void changeSettings(change);
  });

  ipcMain.on(CHANNELS.SWAP_PLACES, (event, first: unknown, second: unknown) => {
    if (isOverlay(event.sender)) void swapPlaces(first, second);
  });

  ipcMain.on(CHANNELS.SHOW_ACCOUNT_MENU, (event, place: unknown) => {
    if (isOverlay(event.sender)) void showAccountMenu(place);
  });

  ipcMain.on(CHANNELS.INSTALL_UPDATE, (event) => {
    if (isOverlay(event.sender)) void confirmUpdate();
  });

  ipcMain.on(CHANNELS.CHECK_FOR_UPDATES, (event) => {
    if (isOverlay(event.sender)) updater.check();
  });

  // The overlay has already asked.
  ipcMain.on(CHANNELS.QUIT_APP, (event) => {
    if (isOverlay(event.sender)) app.quit();
  });
}

function registerWindowSpotHandlers(): void {
  ipcMain.handle(CHANNELS.GET_WINDOW_SPOTS, (event) =>
    findSlot(event.sender) ? windowSpots.spots : {},
  );

  ipcMain.on(CHANNELS.SAVE_WINDOW_SPOT, (event, name: unknown, value: unknown) => {
    const spot = sanitizeWindowSpot(value);

    if (!findSlot(event.sender) || !isWindowName(name) || !spot) return;

    windowSpots.save(name, spot);
    sendWindowSpots();
  });
}

export function registerIpcHandlers(iconStore: IconStore): void {
  registerGameHandlers();
  registerIconHandlers(iconStore);
  registerLootPresetHandlers();
  registerWindowSpotHandlers();
  registerOverlayHandlers();
}
