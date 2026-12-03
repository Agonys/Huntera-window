// Preload for the game views: runs the tweaks (dist/tweaks.js) in the page itself,
// so they can reach the game's objects. The script text comes from the main process,
// which reads it on every page load: a rebuild + view reload picks up the new version.
// Only on huntera.com.br.
const { contextBridge, ipcRenderer, webFrame } = require('electron');

if (location.origin === 'https://huntera.com.br') {
  // For src/game/controllers/multiview-feed.js: report only, nothing that acts on the game.
  contextBridge.exposeInMainWorld('hunteraMultiview', {
    character: (data) => ipcRenderer.send('character', data),
    drop: (drop) => ipcRenderer.send('drop', drop),
    needsIcon: (itemId) => ipcRenderer.invoke('needs-icon', itemId),
    icon: (itemId, dataUrl) => ipcRenderer.send('icon', itemId, dataUrl),
  });

  window.addEventListener('DOMContentLoaded', () => {
    const source = ipcRenderer.sendSync('tweaks-source');
    if (source) webFrame.executeJavaScript(source).catch((err) => console.error('[multiview] tweaks failed', err));
    else console.warn('[multiview] tweaks not found: run `pnpm build`');

    // Tell main the character's nickname (top-left of the game header), for the
    // slot label. Read-only; '' while no character is in game.
    let last = '';
    setInterval(() => {
      const name = document.querySelector('.header-character-name')?.textContent.trim() ?? '';
      if (name !== last) ipcRenderer.send('character-name', last = name);
    }, 1000);
  }, { once: true });
}
