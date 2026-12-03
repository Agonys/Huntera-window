import { contextBridge, ipcRenderer } from 'electron';
import { CHANNELS } from '../shared/channels';
import type { OverlayBridge } from '../shared/types';

const bridge: OverlayBridge = {
  focusSlot: (slotIndex) => ipcRenderer.send(CHANNELS.FOCUS_SLOT, slotIndex),
  showLive: () => ipcRenderer.send(CHANNELS.SHOW_LIVE),
  showOverview: () => ipcRenderer.send(CHANNELS.SHOW_OVERVIEW),
  openSettings: () => ipcRenderer.send(CHANNELS.OPEN_SETTINGS),
  closeSettings: () => ipcRenderer.send(CHANNELS.CLOSE_SETTINGS),
  changeSettings: (change) => ipcRenderer.send(CHANNELS.CHANGE_SETTINGS, change),
  installUpdate: () => ipcRenderer.send(CHANNELS.INSTALL_UPDATE),
  onAlert: (listener) => {
    ipcRenderer.on(CHANNELS.OVERLAY_ALERT, (_event, alert) => listener(alert));
  },
  onState: (listener) => {
    ipcRenderer.on(CHANNELS.OVERLAY_STATE, (_event, state) => listener(state));
  },
};

contextBridge.exposeInMainWorld('multiview', bridge);
