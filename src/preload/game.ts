import { contextBridge, ipcRenderer, webFrame } from 'electron';
import { GAME_URL } from '../config/app';
import { LOG_PREFIXES } from '../config/logs';
import { CHANNELS } from '../shared/channels';
import type { GameBridge } from '../shared/types';
import { formatLogDetails } from '../shared/utils';

const NAME_POLL_MS = 1000;
const NAME_SELECTOR = '.header-character-name';

/** @see docs/decisions/app/display-aid-only.md */
const bridge: GameBridge = {
  character: (character) => ipcRenderer.send(CHANNELS.CHARACTER, character),
  drop: (drop) => ipcRenderer.send(CHANNELS.DROP, drop),
  needsIcon: (itemId) => ipcRenderer.invoke(CHANNELS.NEEDS_ICON, itemId),
  icon: (itemId, dataUrl) => ipcRenderer.send(CHANNELS.ICON, itemId, dataUrl),

  onSettings: (listener) => {
    ipcRenderer.on(CHANNELS.GAME_VIEW_SETTINGS, (_event, settings) => listener(settings));

    void ipcRenderer.invoke(CHANNELS.GET_GAME_VIEW_SETTINGS).then((settings) => {
      if (settings) listener(settings);
    });
  },

  onLootPresets: (listener) => {
    ipcRenderer.on(CHANNELS.LOOT_PRESETS, (_event, presets) => listener(presets));
    void ipcRenderer.invoke(CHANNELS.GET_LOOT_PRESETS).then(listener);
  },
  saveLootPreset: (preset) => ipcRenderer.invoke(CHANNELS.SAVE_LOOT_PRESET, preset),
  deleteLootPreset: (id) => ipcRenderer.send(CHANNELS.DELETE_LOOT_PRESET, id),

  onWindowSpots: (listener) => {
    ipcRenderer.on(CHANNELS.WINDOW_SPOTS, (_event, spots) => listener(spots));
    void ipcRenderer.invoke(CHANNELS.GET_WINDOW_SPOTS).then(listener);
  },
  saveWindowSpot: (name, spot) => ipcRenderer.send(CHANNELS.SAVE_WINDOW_SPOT, name, spot),
};

function runTweaks(): void {
  const source: string = ipcRenderer.sendSync(CHANNELS.TWEAKS_SOURCE);

  if (!source) {
    console.warn(`${LOG_PREFIXES.PRELOAD} tweaks not found: run \`pnpm build\``);
    return;
  }

  webFrame.executeJavaScript(source).catch((error: unknown) => {
    console.error(`${LOG_PREFIXES.PRELOAD} tweaks failed`, formatLogDetails([error]));
  });
}

function reportCharacterName(): void {
  let lastName = '';

  setInterval(() => {
    const name = document.querySelector(NAME_SELECTOR)?.textContent.trim() ?? '';

    if (name === lastName) return;

    lastName = name;
    ipcRenderer.send(CHANNELS.CHARACTER_NAME, name);
  }, NAME_POLL_MS);
}

function onPageReady(): void {
  runTweaks();
  reportCharacterName();
}

if (location.origin === GAME_URL) {
  contextBridge.exposeInMainWorld('hunteraMultiview', bridge);
  window.addEventListener('DOMContentLoaded', onPageReady, { once: true });
}
