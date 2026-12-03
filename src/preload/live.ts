import { contextBridge, ipcRenderer } from 'electron';
import { CHANNELS } from '../shared/channels';
import type { LiveBridge } from '../shared/types';

const bridge: LiveBridge = {
  onUpdate: (listener) => {
    ipcRenderer.on(CHANNELS.LIVE_UPDATE, (_event, update) => listener(update));
  },
  onCharacters: (listener) => {
    ipcRenderer.on(CHANNELS.LIVE_CHARACTERS, (_event, characters) => listener(characters));
  },
};

contextBridge.exposeInMainWorld('live', bridge);
