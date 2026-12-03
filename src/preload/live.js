// Bridge for the Live tab: receives updates, sends nothing.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('live', {
  onUpdate: (fn) => ipcRenderer.on('live', (_e, update) => fn(update)),
  onCharacters: (fn) => ipcRenderer.on('live-characters', (_e, list) => fn(list)),
});
