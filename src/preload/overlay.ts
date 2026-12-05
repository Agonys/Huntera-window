import { contextBridge, ipcRenderer } from 'electron';
import { CHANNELS } from '../shared/channels';
import type { OverlayBridge } from '../shared/types';

const bridge: OverlayBridge = {
  focusSlot: (slotIndex) => ipcRenderer.send(CHANNELS.FOCUS_SLOT, slotIndex),
  showLive: () => ipcRenderer.send(CHANNELS.SHOW_LIVE),
  showOverview: () => ipcRenderer.send(CHANNELS.SHOW_OVERVIEW),
  openModal: (name) => ipcRenderer.send(CHANNELS.OPEN_MODAL, name),
  closeModal: () => ipcRenderer.send(CHANNELS.CLOSE_MODAL),
  changeSettings: (change) => ipcRenderer.send(CHANNELS.CHANGE_SETTINGS, change),
  swapPlaces: (first, second) => ipcRenderer.send(CHANNELS.SWAP_PLACES, first, second),
  showAccountMenu: (place) => ipcRenderer.send(CHANNELS.SHOW_ACCOUNT_MENU, place),
  installUpdate: () => ipcRenderer.send(CHANNELS.INSTALL_UPDATE),
  checkForUpdates: () => ipcRenderer.send(CHANNELS.CHECK_FOR_UPDATES),
  quitApp: () => ipcRenderer.send(CHANNELS.QUIT_APP),
  onAlert: (listener) => {
    ipcRenderer.on(CHANNELS.OVERLAY_ALERT, (_event, alert) => listener(alert));
  },
  onState: (listener) => {
    ipcRenderer.on(CHANNELS.OVERLAY_STATE, (_event, state) => listener(state));
  },
};

contextBridge.exposeInMainWorld('multiview', bridge);
