// Huntera Multiview: up to 4 game views in one window.
//
// Overview: 2x2 grid of live views, zoomed out so the game keeps its desktop
// layout. A transparent overlay on top catches clicks (a click picks a slot;
// it never reaches the game). Focus: one view fills the window below a thin
// bar; the others are hidden. Hotkeys: Ctrl+1..4 focus a slot, Ctrl+0 / Ctrl+`
// back to the overview. Ctrl+Shift+F12: DevTools of the view in front.
//
// Every slot has its own persistent storage partition (`persist:slotN`), so
// cookies (the game's session) and localStorage are separate per slot, like
// four browser profiles.
const fs = require('node:fs');
const path = require('node:path');
const { app, BaseWindow, Menu, WebContentsView, ipcMain, shell } = require('electron');

const GAME_URL = 'https://huntera.com.br';
const SLOTS = 4; // the game allows at most 4 accounts per person: never more
const BAR = 32; // focus-mode bar height (px)
const GAP = 2; // gap between overview tiles (px)
const OVERVIEW_ZOOM = 0.5;
const BG = '#1a1b26';
// The Huntera Tweaks userscript, built by `pnpm build` in the project root.
const USERSCRIPT = path.join(__dirname, '..', '..', 'dist', 'huntera.user.js');

let win;
let overlay;
const slots = []; // { view, name } (name = nickname, '' until a character is in game)
let focused = null; // null = overview, else slot index

function createSlot(i) {
  const view = new WebContentsView({
    webPreferences: {
      partition: `persist:slot${i + 1}`,
      preload: path.join(__dirname, 'game-preload.js'), // injects the userscript
      backgroundThrottling: false, // views you aren't looking at keep running
      contextIsolation: true,
      sandbox: true,
    },
  });
  view.setBackgroundColor(BG);
  const slot = { view, name: '' };
  const wc = view.webContents;

  // Links meant for a new tab (Twitch, Discord, ...) open in the system browser.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // New page = not in game yet; game-preload reports the nickname again.
  wc.on('did-navigate', () => { slot.name = ''; sendState(); });
  wc.on('did-finish-load', () => applyZoom(i)); // a navigation resets the zoom
  wc.on('before-input-event', onHotkey);

  wc.loadURL(GAME_URL);
  return slot;
}

function createOverlay() {
  const view = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'overlay-preload.js'),
      contextIsolation: true,
      sandbox: true,
    },
  });
  view.setBackgroundColor('#00000000'); // transparent: the tiles show through
  view.webContents.on('before-input-event', onHotkey);
  view.webContents.on('did-finish-load', sendState);
  view.webContents.loadFile(path.join(__dirname, 'overlay.html'));
  return view;
}

function applyZoom(i) {
  const zoom = focused === null ? OVERVIEW_ZOOM : 1;
  const wc = slots[i].view.webContents;
  if (wc.getZoomFactor() !== zoom) wc.setZoomFactor(zoom);
}

function layout() {
  if (!win) return;
  const { width, height } = win.getContentBounds();
  if (focused === null) {
    const w = Math.floor((width - GAP) / 2);
    const h = Math.floor((height - GAP) / 2);
    slots.forEach(({ view }, i) => {
      view.setBounds({ x: (i % 2) * (w + GAP), y: Math.floor(i / 2) * (h + GAP), width: w, height: h });
      view.setVisible(true);
      view.webContents.setAudioMuted(true);
      applyZoom(i);
    });
    overlay.setBounds({ x: 0, y: 0, width, height });
  } else {
    slots.forEach(({ view }, i) => {
      const on = i === focused;
      view.setVisible(on);
      view.webContents.setAudioMuted(!on);
      if (on) view.setBounds({ x: 0, y: BAR, width, height: height - BAR });
      applyZoom(i);
    });
    overlay.setBounds({ x: 0, y: 0, width, height: BAR });
  }
  sendState();
}

function sendState() {
  if (!overlay || overlay.webContents.isLoading()) return;
  overlay.webContents.send('state', {
    focused,
    slots: slots.map((s, i) => ({ index: i, title: s.name ? `Huntera - ${s.name}` : 'Huntera' })),
    tile: (() => {
      const { width, height } = win.getContentBounds();
      return { w: Math.floor((width - GAP) / 2), h: Math.floor((height - GAP) / 2), gap: GAP };
    })(),
  });
}

function focusSlot(i) {
  if (!Number.isInteger(i) || i < 0 || i >= SLOTS) return;
  focused = i;
  layout();
  slots[i].view.webContents.focus();
}

function showOverview() {
  focused = null;
  layout();
  overlay.webContents.focus();
}

function onHotkey(event, input) {
  if (input.type !== 'keyDown') return;
  if (input.key === 'F12' && input.control && input.shift) { // DevTools of the view in front
    event.preventDefault();
    (focused === null ? overlay : slots[focused].view).webContents.toggleDevTools();
    return;
  }
  if (!input.control || input.alt || input.meta || input.shift) return;
  // By physical key too: with Ctrl held, ` doesn't always arrive as '`' (layouts, dead keys).
  if (input.key === '0' || input.key === '`' || input.code === 'Backquote') {
    event.preventDefault();
    showOverview();
  } else if (/^[1-4]$/.test(input.key)) {
    event.preventDefault();
    focusSlot(Number(input.key) - 1);
  }
}

// Dev only: MULTIVIEW_DEBUG_PORT=9333 exposes the views over the DevTools protocol.
if (process.env.MULTIVIEW_DEBUG_PORT) app.commandLine.appendSwitch('remote-debugging-port', process.env.MULTIVIEW_DEBUG_PORT);

// One app instance: a second launch just brings the existing window forward.
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });

app.whenReady().then(() => {
  Menu.setApplicationMenu(null); // no File/Edit/View bar; the game gets the whole window
  win = new BaseWindow({ width: 1600, height: 900, backgroundColor: BG, title: 'Huntera Multiview' });
  for (let i = 0; i < SLOTS; i++) {
    slots.push(createSlot(i));
    win.contentView.addChildView(slots[i].view);
  }
  overlay = createOverlay();
  win.contentView.addChildView(overlay); // added last: on top
  win.on('resize', layout);
  win.on('closed', () => { win = null; });
  // Game views ask for the userscript on every page load (read fresh: rebuild + reload updates it).
  ipcMain.on('userscript-source', (e) => {
    const isSlot = slots.some((s) => s.view.webContents === e.sender);
    try { e.returnValue = isSlot ? fs.readFileSync(USERSCRIPT, 'utf8') : ''; } catch { e.returnValue = ''; }
  });
  ipcMain.on('character-name', (e, name) => {
    const slot = slots.find((s) => s.view.webContents === e.sender);
    if (!slot || typeof name !== 'string') return;
    slot.name = name.slice(0, 64);
    sendState();
  });
  ipcMain.on('focus-slot', (_e, i) => focusSlot(i));
  ipcMain.on('overview', () => showOverview());
  layout();
});

app.on('window-all-closed', () => app.quit());
