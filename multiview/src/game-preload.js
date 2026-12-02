// Preload for the game views: runs the Huntera Tweaks userscript in the page,
// the way Tampermonkey does with `@grant none` + `@run-at document-idle`.
// The script text comes from the main process (it reads ../dist/huntera.user.js
// on every page load, so a rebuild + view reload picks up the new version).
// Only on huntera.com.br, like the userscript's @match.
const { contextBridge, ipcRenderer, webFrame } = require('electron');

if (location.origin === 'https://huntera.com.br') {
  // For src/controllers/multiview-feed.js: report only, nothing that acts on the game.
  contextBridge.exposeInMainWorld('hunteraMultiview', {
    character: (data) => ipcRenderer.send('character', data),
    drop: (drop) => ipcRenderer.send('drop', drop),
    needsIcon: (itemId) => ipcRenderer.invoke('needs-icon', itemId),
    icon: (itemId, dataUrl) => ipcRenderer.send('icon', itemId, dataUrl),
  });

  window.addEventListener('DOMContentLoaded', () => {
    const source = ipcRenderer.sendSync('userscript-source');
    if (source) webFrame.executeJavaScript(source).catch((err) => console.error('[multiview] userscript failed', err));
    else console.warn('[multiview] userscript not found: run `pnpm build` in the project root');

    // Tell main the character's nickname (top-left of the game header), for the
    // slot label. Read-only; '' while no character is in game.
    let last = '';
    setInterval(() => {
      const name = document.querySelector('.header-character-name')?.textContent.trim() ?? '';
      if (name !== last) ipcRenderer.send('character-name', last = name);
    }, 1000);
  }, { once: true });
}
