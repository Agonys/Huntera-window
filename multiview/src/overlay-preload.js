// Bridge for the overlay page only (game views get no preload).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('multiview', {
  focusSlot: (i) => ipcRenderer.send('focus-slot', i),
  overview: () => ipcRenderer.send('overview'),
  onState: (fn) => ipcRenderer.on('state', (_e, state) => fn(state)),
});
