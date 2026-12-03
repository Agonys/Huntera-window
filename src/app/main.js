// Huntera Multiview: up to 4 game views in one window.
//
// Overview: 2x2 grid of live views, zoomed out so the game keeps its desktop
// layout. A transparent overlay on top catches clicks (a click picks a slot;
// it never reaches the game). Focus: one view fills the window below a thin
// bar; the others are hidden. Live: character data and the drop log of all slots.
// Hotkeys: Ctrl+1..4 focus a slot, Ctrl+5 Live, Ctrl+0 / Ctrl+` overview. Ctrl+Shift+F12: DevTools of the view in front.
//
// Every slot has its own persistent storage partition (`persist:slotN`), so
// cookies (the game's session) and localStorage are separate per slot, like
// four browser profiles.
const fs = require('node:fs');
const path = require('node:path');
const { app, BaseWindow, Menu, WebContentsView, ipcMain, protocol, shell } = require('electron');
const { createDropStore } = require('./drop-store');
const { createIconStore } = require('./icon-store');

const GAME_URL = 'https://huntera.com.br';
const SLOTS = 4; // the game allows at most 4 accounts per person: never more
const BAR = 32; // tab bar height (px)
const GAP = 2; // gap between overview tiles (px)
const OVERVIEW_ZOOM = 0.5;
const BG = '#1a1b26';
const LIVE_PUSH_MS = 250; // Live tab updates are sent at most this often
const LIVE_CHARACTERS_MS = 16; // character data goes sooner (one frame, to join slots changing together)
const PRELOAD = path.join(__dirname, '..', 'preload');
const VIEWS = path.join(__dirname, '..', 'views');
// The tweaks that run in the game views, built by `pnpm build`.
const TWEAKS = path.join(__dirname, '..', '..', 'dist', 'tweaks.js');

// The data folder holds the logins of all slots: keep it (and the package name,
// which Chromium uses for the cookie encryption key) the same, whatever the app is called.
if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', path.join(app.getPath('appData'), 'huntera-multiview'));

let win;
let overlay;
let live;
let drops;
let icons;
const slots = []; // { view, name, character } (name = nickname, '' until a character is in game)
let focused = null; // null = overview, 'live' = Live tab, else slot index

function createSlot(i) {
  const view = new WebContentsView({
    webPreferences: {
      partition: `persist:slot${i + 1}`,
      preload: path.join(PRELOAD, 'game.js'), // runs the tweaks
      backgroundThrottling: false, // views you aren't looking at keep running
      contextIsolation: true,
      sandbox: true,
    },
  });
  view.setBackgroundColor(BG);
  const slot = { view, name: '', character: null };
  const wc = view.webContents;

  // Links meant for a new tab (Twitch, Discord, ...) open in the system browser.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // New page = not in game yet; preload/game.js reports the nickname again.
  wc.on('did-navigate', () => { slot.name = ''; slot.character = null; sendState(); pushLive(); });
  wc.on('did-finish-load', () => applyZoom(i)); // a navigation resets the zoom
  wc.on('before-input-event', onHotkey);

  wc.loadURL(GAME_URL);
  return slot;
}

function createOverlay() {
  const view = new WebContentsView({
    webPreferences: {
      preload: path.join(PRELOAD, 'overlay.js'),
      contextIsolation: true,
      sandbox: true,
    },
  });
  view.setBackgroundColor('#00000000'); // transparent: the tiles show through
  view.webContents.on('before-input-event', onHotkey);
  view.webContents.on('did-finish-load', sendState);
  view.webContents.loadFile(path.join(VIEWS, 'overlay.html'));
  return view;
}

function createLive() {
  const view = new WebContentsView({
    webPreferences: { preload: path.join(PRELOAD, 'live.js'), contextIsolation: true, sandbox: true },
  });
  view.setBackgroundColor(BG);
  view.webContents.on('before-input-event', onHotkey);
  view.webContents.on('did-finish-load', () => pushLive(true));
  view.webContents.loadFile(path.join(VIEWS, 'live.html'));
  return view;
}

// Live tab updates: only while it is open, batched. `full` sends the whole
// history (tab opened); otherwise just what's new since the last push.
let liveTimer = null;
let liveDrops = [];
let liveIcons = [];
function pushLive(full = false) {
  if (focused !== 'live' || !live) { liveDrops = []; liveIcons = []; return; }
  if (!full) {
    liveTimer ??= setTimeout(sendLive, LIVE_PUSH_MS, false);
    return;
  }
  sendLive(true);
}
let charactersTimer = null;
function pushCharacters() {
  if (focused !== 'live' || !live) return;
  charactersTimer ??= setTimeout(() => {
    charactersTimer = null;
    if (focused === 'live' && win) live.webContents.send('live-characters', slots.map((s) => s.character));
  }, LIVE_CHARACTERS_MS);
}
function sendLive(full) {
  clearTimeout(liveTimer);
  liveTimer = null;
  if (focused !== 'live' || !win) return;
  live.webContents.send('live', {
    full,
    drops: full ? drops.all() : liveDrops,
    oldest: drops.oldestId(),
    icons: liveIcons,
    characters: slots.map((s) => s.character),
  });
  liveDrops = [];
  liveIcons = [];
}

function applyZoom(i) {
  const zoom = focused === i ? 1 : OVERVIEW_ZOOM;
  const wc = slots[i].view.webContents;
  if (wc.getZoomFactor() !== zoom) wc.setZoomFactor(zoom);
}

function layout() {
  if (!win) return;
  const { width, height } = win.getContentBounds();
  live.setVisible(focused === 'live');
  const w = Math.floor((width - GAP) / 2);
  const h = Math.floor((height - BAR - GAP) / 2);
  // Views you can't see keep their overview size and zoom, so a switch between
  // overview and fullscreen only re-renders one view instead of all four.
  slots.forEach(({ view }, i) => {
    const on = i === focused;
    view.setBounds(on
      ? { x: 0, y: BAR, width, height: height - BAR }
      : { x: (i % 2) * (w + GAP), y: BAR + Math.floor(i / 2) * (h + GAP), width: w, height: h });
    view.setVisible(on || focused === null);
    view.webContents.setAudioMuted(!on);
    applyZoom(i);
  });
  if (focused === 'live') live.setBounds({ x: 0, y: BAR, width, height: height - BAR });
  overlay.setBounds({ x: 0, y: 0, width, height: focused === null ? height : BAR });
  sendState();
}

function sendState() {
  if (!overlay || overlay.webContents.isLoading()) return;
  overlay.webContents.send('state', {
    focused,
    slots: slots.map((s, i) => ({ index: i, title: s.name ? `Huntera - ${s.name}` : 'Huntera' })),
    tile: (() => {
      const { width, height } = win.getContentBounds();
      return { w: Math.floor((width - GAP) / 2), h: Math.floor((height - BAR - GAP) / 2), gap: GAP, top: BAR };
    })(),
  });
}

function focusSlot(i) {
  if (!Number.isInteger(i) || i < 0 || i >= SLOTS) return;
  focused = i;
  layout();
  slots[i].view.webContents.focus();
}

function showLive() {
  focused = 'live';
  layout();
  live.webContents.focus();
  pushLive(true);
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
    (focused === null ? overlay : focused === 'live' ? live : slots[focused].view).webContents.toggleDevTools();
    return;
  }
  if (!input.control || input.alt || input.meta || input.shift) return;
  // By physical key too: with Ctrl held, ` doesn't always arrive as '`' (layouts, dead keys).
  if (input.key === '0' || input.key === '`' || input.code === 'Backquote') {
    event.preventDefault();
    showOverview();
  } else if (input.key === '5') {
    event.preventDefault();
    showLive();
  } else if (/^[1-4]$/.test(input.key)) {
    event.preventDefault();
    focusSlot(Number(input.key) - 1);
  }
}

// Dev only: MULTIVIEW_DEBUG_PORT=9333 exposes the views over the DevTools protocol.
if (process.env.MULTIVIEW_DEBUG_PORT) app.commandLine.appendSwitch('remote-debugging-port', process.env.MULTIVIEW_DEBUG_PORT);

// Item icons for the Live tab: item-icon://icon/<itemId>
protocol.registerSchemesAsPrivileged([{ scheme: 'item-icon', privileges: { standard: true, secure: true } }]);

// One app instance: a second launch just brings the existing window forward.
const firstInstance = app.requestSingleInstanceLock();
if (!firstInstance) app.quit();
app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });

app.whenReady().then(() => {
  if (!firstInstance) return; // quitting: don't touch the icon database
  drops = createDropStore();
  icons = createIconStore(path.join(app.getPath('userData'), 'item-icons.sqlite'));
  protocol.handle('item-icon', (req) => {
    const png = icons.get(Number(new URL(req.url).pathname.slice(1)));
    return png
      ? new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': 'max-age=31536000, immutable' } })
      : new Response('', { status: 404 });
  });
  Menu.setApplicationMenu(null); // no File/Edit/View bar; the game gets the whole window
  win = new BaseWindow({ width: 1600, height: 900, backgroundColor: BG, title: 'Huntera Multiview' });
  for (let i = 0; i < SLOTS; i++) {
    slots.push(createSlot(i));
    win.contentView.addChildView(slots[i].view);
  }
  live = createLive();
  win.contentView.addChildView(live);
  overlay = createOverlay();
  win.contentView.addChildView(overlay); // added last: on top
  win.on('resize', layout);
  win.on('closed', () => { win = null; });
  // Game views ask for the tweaks on every page load (read fresh: rebuild + reload updates it).
  ipcMain.on('tweaks-source', (e) => {
    const isSlot = slots.some((s) => s.view.webContents === e.sender);
    try { e.returnValue = isSlot ? fs.readFileSync(TWEAKS, 'utf8') : ''; } catch { e.returnValue = ''; }
  });
  ipcMain.on('character-name', (e, name) => {
    const slot = slots.find((s) => s.view.webContents === e.sender);
    if (!slot || typeof name !== 'string') return;
    slot.name = name.slice(0, 64);
    sendState();
  });
  ipcMain.on('focus-slot', (_e, i) => focusSlot(i));
  // From multiview-feed.js in the game views. Only our own slots, values checked.
  const slotOf = (e) => slots.find((s) => s.view.webContents === e.sender);
  ipcMain.on('character', (e, c) => {
    const slot = slotOf(e);
    if (!slot) return;
    slot.character = c && typeof c.name === 'string'
      ? { name: c.name.slice(0, 64), vocation: String(c.vocation).slice(0, 64), level: Number(c.level) || 0, percent: Number(c.percent) || 0,
          health: Number(c.health) || 0, maxHealth: Number(c.maxHealth) || 0, healthRegen: Number(c.healthRegen) || 0,
          mana: Number(c.mana) || 0, maxMana: Number(c.maxMana) || 0, manaRegen: Number(c.manaRegen) || 0,
          expHour: Number.isFinite(c.expHour) ? c.expHour : null, expEstimated: !!c.expEstimated,
          levelMin: Number.isFinite(c.levelMin) ? c.levelMin : null,
          capacity: Number.isFinite(c.capacity) ? c.capacity : null, carried: Number.isFinite(c.carried) ? c.carried : null,
          gold: Number.isFinite(c.gold) ? c.gold : null, balance: Number.isFinite(c.balance) ? c.balance : null,
          loot: Number.isFinite(c.loot) ? c.loot : null, waste: Number.isFinite(c.waste) ? c.waste : null,
          balanceEstimated: !!c.balanceEstimated, unsold: Number(c.unsold) || 0,
          balanceEstimate: Number.isFinite(c.balanceEstimate) ? c.balanceEstimate : null,
          lootGold: Number(c.lootGold) || 0, lootItems: Number(c.lootItems) || 0,
          stamina: Number.isFinite(c.stamina) ? c.stamina : null,
          activity: typeof c.activity === 'string' ? c.activity.slice(0, 64) : null, dead: !!c.dead, online: !!c.online }
      : null;
    pushCharacters();
  });
  ipcMain.on('drop', (e, d) => {
    if (!slotOf(e) || !d || !Number.isInteger(d.itemId) || typeof d.name !== 'string' || typeof d.character !== 'string') return;
    const entry = drops.add({
      at: Number.isFinite(d.at) ? d.at : Date.now(),
      character: d.character.slice(0, 64),
      itemId: d.itemId,
      name: d.name.slice(0, 128),
      count: Number.isInteger(d.count) && d.count > 0 ? d.count : 1,
      value: Number.isFinite(d.value) ? d.value : null,
      monster: typeof d.monster === 'string' ? d.monster.slice(0, 64) : null,
      color: /^#[0-9a-f]{3,8}$/i.test(d.color) ? d.color : null,
    });
    if (Number.isFinite(d.alertMs)) { // valuable: shown in the tab bar of the focused view
      overlay.webContents.send('alert', { ...entry, durationMs: Math.min(60_000, Math.max(500, d.alertMs)) });
    }
    liveDrops.push(entry);
    pushLive();
  });
  ipcMain.handle('needs-icon', (e, id) => !!slotOf(e) && Number.isInteger(id) && !icons.has(id));
  ipcMain.on('icon', (e, id, dataUrl) => {
    if (!slotOf(e) || !Number.isInteger(id) || !icons.add(id, dataUrl)) return;
    liveIcons.push(id);
    pushLive();
  });
  ipcMain.on('live', () => showLive());
  ipcMain.on('overview', () => showOverview());
  layout();
});

app.on('window-all-closed', () => app.quit());
