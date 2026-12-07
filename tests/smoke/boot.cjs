// Electron entry of the smoke test: the real app with the game site faked (no network).
const fs = require('node:fs');
const path = require('node:path');
const { app, session, webContents, BaseWindow, Menu, dialog } = require('electron');

const { isExpected } = require('./compare.cjs');
const { createRecorder } = require('./createRecorder.cjs');

const root = path.join(__dirname, '..', '..');
const { main } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const fakeGame = path.join(__dirname, 'fakeGame');
const GAME_ORIGIN = 'https://huntera.com.br';
const SLOTS = 4;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const golden = process.env.SMOKE_GOLDEN ? JSON.parse(fs.readFileSync(process.env.SMOKE_GOLDEN, 'utf8')) : null;
const steps = {};
const { record: recordStep, recordAfter } = createRecorder({ steps, expectedSteps: golden, isExpected });
const errors = [];

app.whenReady().then(() => {
  for (let slot = 1; slot <= SLOTS; slot++) {
    session.fromPartition(`persist:slot${slot}`).protocol.handle('https', (request) => {
      const url = new URL(request.url);
      if (url.origin !== GAME_ORIGIN) return new Response('', { status: 404 });
      const name = url.pathname === '/' ? 'index.html' : path.basename(url.pathname);
      const file = path.join(fakeGame, name);
      if (!fs.existsSync(file)) return new Response('', { status: 404 });
      const type = name.endsWith('.js') ? 'text/javascript' : 'text/html';
      return new Response(fs.readFileSync(file, 'utf8').replace('PLAYER', `Player${slot}`), { headers: { 'content-type': type } });
    });
  }
});

app.on('web-contents-created', (_event, contents) => {
  contents.on('console-message', ({ level, message }) => {
    if (level === 'error' || level === 'warning') errors.push(message);
  });
  contents.on('preload-error', (_preloadEvent, _file, error) => errors.push(String(error)));
});

require(path.join(root, main));

const isGame = (view) => view.webContents.getURL().startsWith(GAME_ORIGIN);
// In the order they were opened, not stacked: the view in front is moved to the top.
const views = () => {
  const children = BaseWindow.getAllWindows()[0].contentView.children;
  const games = children.filter(isGame).sort((first, second) => first.webContents.id - second.webContents.id);

  return [...games, ...children.filter((view) => !isGame(view))];
};
const games = () => views().filter(isGame);
const page = (title) => webContents.getAllWebContents().find((contents) => contents.getURL().endsWith(`${title}.html`));
const run = (contents, code) => contents.executeJavaScript(code);
const layoutNow = () => views().map((view) => ({
  bounds: view.getBounds(),
  visible: view.getVisible(),
  zoom: view.webContents.getZoomFactor(),
  muted: view.webContents.isAudioMuted(),
}));
const questions = [];
const record = async (name, read, settleMs = 600) => {
  await recordStep(name, read, settleMs);
  questions.length = 0;
};
const recordUnchanged = async (name, read, settleMs = 600) => {
  await recordAfter(name, read, settleMs);
  questions.length = 0;
};
const until = async (isReady, maxWaitMs = 15_000) => {
  const deadline = Date.now() + maxWaitMs;
  for (;;) {
    if (await isReady().catch(() => false)) return;
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${isReady}`);
    await wait(50);
  }
};
const hasSlots = async (count) => {
  const tabs = await run(page('overlay'), 'document.getElementById("tabs").innerText');
  return games().length === count && tabs.match(/Player/g).length === count;
};
const press = async (contents, keyCode, modifiers = ['control']) => {
  contents.sendInputEvent({ type: 'keyDown', keyCode, modifiers });
  contents.sendInputEvent({ type: 'keyUp', keyCode, modifiers });
};

app.whenReady().then(async () => {
  try {
    await until(() => hasSlots(SLOTS));
    BaseWindow.getAllWindows()[0].setContentSize(1600, 900);
    const overlay = page('overlay');
    const live = page('live');
    const bodyOf = (contents) => run(contents, 'document.body.outerHTML');

    await record('overview', async () => ({ layout: layoutNow(), overlay: await bodyOf(overlay) }));

    const scenario = fs.readFileSync(path.join(__dirname, 'scenario.js'), 'utf8');
    const helpers = ['compare.cjs', 'createRecorder.cjs'].map((name) => fs.readFileSync(path.join(__dirname, name), 'utf8')).join('\n');
    const expectedSteps = JSON.stringify(golden?.game ?? null);
    steps.game = await run(games()[0].webContents, `(async () => {${helpers}\nconst expectedSteps = ${expectedSteps};\n${scenario}})()`);

    await record('window spots in another view', () => run(games()[1].webContents, 'new Promise((resolve) => window.hunteraMultiview.onWindowSpots(resolve))'));

    await run(overlay, 'document.querySelectorAll(".tile")[1].click()');
    await record('focus by tile', async () => ({ layout: layoutNow(), overlay: await bodyOf(overlay) }));

    await run(games()[0].webContents, `(async () => {
      for (const on of [true]) document.querySelector('.tm-alert input[type="checkbox"]').click();
      fake.emit({ type: 'loot-drop', item: { uid: 99, itemId: 100, count: 2, name: 'fire sword' } });
      fake.emit({ type: 'loot-drop', item: { uid: 98, itemId: 100, count: 1, name: 'fire sword' } });
    })()`);
    await record('alert in the tab bar', () => run(overlay, 'document.getElementById("ticker").outerHTML'), 900);

    await press(games()[1].webContents, '5');
    await record('live by hotkey', async () => ({ layout: layoutNow(), live: await bodyOf(live) }), 1500);

    await run(live, 'document.getElementById("merge").click()');
    await record('live unmerged', () => run(live, '[...document.querySelectorAll("#rows .row")].map((row) => row.innerText)'));
    await run(live, 'document.getElementById("min-on").click(); const min = document.getElementById("min"); min.value = "3k"; min.dispatchEvent(new Event("input"))');
    await record('live minimum', () => run(live, '[document.getElementById("total").textContent, [...document.querySelectorAll("#rows .row:not([hidden])")].length]'));
    await run(live, 'min.value = "x"; min.dispatchEvent(new Event("input")); const search = document.getElementById("search"); search.value = "golem"; search.dispatchEvent(new Event("input"))');
    await record('live search', () => run(live, '[document.getElementById("filters").outerHTML, [...document.querySelectorAll("#rows .row:not([hidden])")].length]'));
    await run(live, 'document.querySelectorAll("#names button")[1].click()');
    await record('live character filter', () => run(live, 'document.getElementById("names").outerHTML'));
    await record('live images', () => run(live, '[...document.querySelectorAll("#rows img")].map((img) => [img.dataset.item, img.naturalWidth])'));
    await record('live settings', () => run(live, 'localStorage.getItem("live")'));

    // Two messages inside one poll, then one more drop: pushed while Live is open.
    await run(games()[0].webContents, 'fake.state.stamina = 600 * 60000; fake.state.gold = 20000; fake.emit({ type: "player-stats" }); fake.emit({ type: "loot-drop", item: { uid: 97, itemId: 200, count: 1, name: "small ruby" } })');
    await record('live updated', () => run(live, '[document.getElementById("characters").outerHTML, document.getElementById("gold").outerHTML, document.querySelectorAll("#rows .row").length]'), 1500);

    await press(live, '0');
    await record('overview by hotkey', () => layoutNow());
    await press(overlay, '3');
    await record('focus by hotkey', () => layoutNow());
    BaseWindow.getAllWindows()[0].setContentSize(1200, 700);
    await record('resized', () => layoutNow());
    await run(overlay, 'document.querySelector("#tabs button").click()');
    await record('overview by tab', () => layoutNow());
    const reloaded = new Promise((resolve) => games()[0].webContents.once('did-finish-load', resolve));
    games()[0].webContents.reload();
    await reloaded;
    await record('reloaded', async () => ({ zoom: games()[0].webContents.getZoomFactor(), loaded: await run(games()[0].webContents, 'window.__hunteraTweaksLoaded') }), 3000);

    // Loot presets: saved in one view, applied in another.
    const [saver, applier] = games().map((view) => view.webContents);
    const presetsNow = (contents) => run(contents, `({
      nav: document.getElementById('tm-nav-loot-presets')?.outerHTML.replace(/src="[^"]*"/, 'src="ICON"'),
      open: !document.querySelector('.tm-loot-presets-window').hidden,
      presets: [...document.querySelectorAll('.tm-preset')].map((preset) => preset.innerText.replace(/ · .*/, ' · DATE')),
      rules: [...document.querySelectorAll('.tm-preset-rules li')].map((rule) => rule.dataset.rule + ' ' + rule.innerText.replace(/\\s+/g, ' ')),
      applied: fake.calls.filter(([name]) => name === 'importLootConfig'),
    })`);
    for (const contents of [saver, applier]) await until(() => run(contents, 'fake.emit({ type: "hello" }), !!window.huntera?.auctionPrice'));
    await record('loot save chip', () => run(saver, 'document.querySelector(".hunt-loot-sort").outerHTML'));
    await run(saver, 'document.querySelector(".tm-loot-save").click()');
    await until(() => run(applier, 'document.querySelector(".tm-loot-presets-window") && 1').then(Boolean));
    await run(applier, 'document.getElementById("tm-nav-loot-presets").click()');
    await until(() => run(applier, 'document.querySelectorAll(".tm-preset").length === 1'));
    await record('loot preset in another view', () => presetsNow(applier));
    await run(applier, 'document.querySelector(".tm-preset-toggle").click(); document.querySelector(".tm-preset-apply").click()');
    await record('loot preset applied', () => presetsNow(applier));
    await run(applier, 'document.querySelector(".tm-preset-delete").click()');
    await recordUnchanged('loot preset delete asks', () => run(applier, 'document.querySelector(".tm-preset-delete").outerHTML'));
    await run(applier, 'document.querySelector(".tm-preset-delete").click()');
    await until(() => run(saver, 'document.querySelector(".tm-loot-presets-window").hidden && document.querySelectorAll(".tm-preset").length === 0'));
    await run(saver, 'document.getElementById("tm-nav-loot-presets").click()');
    await record('loot preset deleted everywhere', () => presetsNow(saver));
    await run(saver, 'document.querySelector(".tm-loot-presets-window header button").click()');

    // Settings.
    let answer = 1;
    dialog.showMessageBox = async (_window, { message }) => { questions.push(message); return { response: answer }; };
    const settingsNow = async () => ({ layout: layoutNow(), slots: games().length, modal: await run(overlay, 'document.querySelector(".backdrop").outerHTML'), tabs: await run(overlay, 'document.getElementById("tabs").innerText'), tiles: await run(overlay, '[...document.querySelectorAll(".tile")].map((tile) => tile.className)'), questions: [...questions] });
    const choose = (index) => run(overlay, `document.querySelectorAll(".choice")[${index}].click()`);
    await run(games()[0].webContents, 'document.querySelector(".header-character-name") && 1');
    await run(overlay, 'document.getElementById("settings-button").click()');
    await record('settings open', settingsNow);
    await choose(1);
    await recordUnchanged('layout change cancelled', settingsNow);
    answer = 0;
    await choose(1);
    await record('layout 2x1', settingsNow, 1500);
    await choose(0);
    await record('layout 1x1', settingsNow, 1500);
    await run(overlay, 'document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))');
    await record('settings closed', settingsNow);
    await press(games()[0].webContents, '0');
    await recordUnchanged('no overview with one slot', () => layoutNow());
    await run(overlay, 'document.getElementById("settings-button").click()');
    await choose(2);
    await record('layout 2x2 again', settingsNow, 4000);
    await choose(0);
    await until(() => hasSlots(1));
    await choose(1);
    await record('overview again after 1x1', () => run(overlay, 'document.body.className + document.querySelectorAll(".tile").length'), 1500);
    await choose(2);
    await until(() => hasSlots(SLOTS));
    questions.length = 0;
    await press(overlay, '2');
    await record('hotkey closes settings', settingsNow);

    // Accounts and places.
    const nickOf = (contents) => run(contents, 'document.querySelector(".header-character-name")?.textContent');
    const placesNow = async () => ({ tiles: await run(overlay, '[...document.querySelectorAll(".tile .label")].map((label) => label.textContent)'), tabs: await run(overlay, 'document.getElementById("tabs").innerText'), views: await Promise.all(games().map(async ({ webContents: contents, getBounds }, index) => [await nickOf(contents), games()[index].getBounds(), games()[index].getVisible()])), questions: [...questions] });
    let menu = [];
    const buildMenu = Menu.buildFromTemplate;
    Menu.buildFromTemplate = (template) => { menu = template; return { popup() {} }; };
    const menuNow = () => menu.map(({ label, checked }) => [label, checked]);
    await press(games()[1].webContents, '0');
    await run(overlay, `{
      const [first, , third] = document.querySelectorAll('.tile');
      const dataTransfer = new DataTransfer();
      for (const [tile, type] of [[first, 'dragstart'], [third, 'dragover'], [third, 'drop'], [first, 'dragend']]) tile.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
    }`);
    await record('tiles swapped by dragging', placesNow);
    await run(overlay, 'document.querySelectorAll(".tile .label")[1].click()');
    await record('account menu', menuNow);
    await run(overlay, 'document.getElementById("settings-button").click()');
    await choose(0);
    await until(() => hasSlots(1));
    questions.length = 0;
    await run(overlay, 'document.querySelector(".close").click()');
    await run(overlay, 'document.querySelector("#bar .account").click()');
    await record('account menu in 1x1', async () => [menuNow(), await placesNow()]);
    answer = 1;
    menu[1].click();
    await recordUnchanged('account change cancelled', placesNow);
    answer = 0;
    menu[1].click();
    await record('account changed in 1x1', placesNow, 4000);
    Menu.buildFromTemplate = buildMenu;

    // Help.
    const helpNow = () => run(overlay, '[...document.querySelectorAll(".backdrop")].map(({ hidden }) => hidden)');
    await run(overlay, 'document.getElementById("help-button").click()');
    await record('help open', async () => [await helpNow(), await run(overlay, 'document.querySelector(".help").innerText'), layoutNow().at(-1).bounds]);
    await run(overlay, 'document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))');
    await record('help closed', async () => [await helpNow(), layoutNow().at(-1).bounds]);

    // What's new: not on a new install, from the settings. Its text isn't recorded: it grows every release.
    const whatsNewNow = () => run(overlay, '({ hidden: document.querySelector(".modal.whats-new").parentElement.hidden, newest: document.querySelector(".whats-new .release h2").textContent, changes: document.querySelectorAll(".whats-new .change").length > 0, steps: document.querySelectorAll(".whats-new ol li").length > 0 })');
    await record("what's new on a new install", whatsNewNow);
    await run(overlay, 'document.getElementById("settings-button").click()');
    await run(overlay, 'document.querySelector(".whats-new-button").click()');
    await record("what's new open", async () => [await helpNow(), await whatsNewNow(), layoutNow().at(-1).bounds]);
    await run(overlay, 'document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))');
    await record("what's new closed", async () => [await helpNow(), layoutNow().at(-1).bounds]);

    // Game view settings: floating texts, lighting, frame rate limit and counter.
    const gameView = games()[0].webContents;
    const sceneNow = () => run(gameView, '({ texts: window.fakeScene.texts, lighting: window.fakeScene.devVisualFeatures.lighting, sfx: window.fakeScene.devVisualFeatures.sfx, limit: window.fakeScene.game.loop.fpsLimit, counter: /^(\\d+|–) FPS$/.test(document.querySelector(".tm-frame-rate")?.textContent ?? "") })');
    const hasCounter = (isShown) => run(gameView, `!!document.querySelector(".tm-frame-rate") === ${isShown}`);
    const chooseSetting = (title, index) => run(overlay, `document.querySelector('[aria-label="${title}"] .choice:nth-child(${index})').click()`);
    const setSwitch = (title, isOn) => run(overlay, `{ const toggle = document.querySelector('[role="switch"][aria-label="${title}"]'); if (toggle.getAttribute('aria-checked') !== '${isOn}') toggle.click(); }`);
    const showTexts = () => run(gameView, 'window.fakeScene.showSayById(1, "spell", "exura ico"), window.fakeScene.queueMergedFloat({}, "hit", 25), window.fakeScene.showFloatingText(1, 0, 0, "-40")');
    await showTexts();
    await record('floating texts shown', sceneNow);
    await run(overlay, 'document.getElementById("settings-button").click()');
    await setSwitch('Floating texts', false);
    await setSwitch('Lighting', false);
    await chooseSetting('Frame rate', 2);
    await setSwitch('Frame rate counter', true);
    await record('game view settings changed', () => run(overlay, 'document.querySelector(".modal.settings").outerHTML'));
    await until(() => hasCounter(true));
    await showTexts();
    await record('floating texts off, 30 FPS, counter', sceneNow, 1500);
    await setSwitch('Floating texts', true);
    await setSwitch('Lighting', true);
    await chooseSetting('Frame rate', 1);
    await setSwitch('Frame rate counter', false);
    await until(() => hasCounter(false));
    await showTexts();
    await record('game view settings back', sceneNow);
    await run(overlay, 'window.multiview.closeModal()');

    // Interactive mode: the overview's tiles are played in place, the keyboard follows the mouse.
    const interactiveNow = () => ({ overlay: layoutNow().at(-1).bounds, focused: games().map(({ webContents: contents }) => contents.isFocused()) });
    const moveMouseOver = (place) => games()[place].webContents.sendInputEvent({ type: 'mouseMove', x: 20, y: 20 });
    await run(overlay, 'document.getElementById("settings-button").click()');
    await choose(2);
    await until(() => hasSlots(SLOTS));
    await setSwitch('Interactive mode', true);
    await run(overlay, 'window.multiview.closeModal()');
    await run(overlay, 'window.multiview.showOverview()');
    await record('interactive overview', interactiveNow, 1500);
    moveMouseOver(2);
    await record('keyboard follows the mouse', interactiveNow);
    moveMouseOver(1);
    await record('keyboard follows the mouse again', interactiveNow);
    await run(overlay, 'window.multiview.focusSlot(3)');
    await record('interactive mode, slot opened', () => layoutNow(), 1500);
    await run(overlay, 'window.multiview.showOverview()');
    await record('interactive overview again', interactiveNow, 1500);
    const holdAlt = (type) => games()[1].webContents.sendInputEvent({ type, keyCode: 'Alt' });
    holdAlt('keyDown');
    await recordUnchanged('alt without hold alt to arrange', interactiveNow);
    holdAlt('keyUp');
    await run(overlay, 'document.getElementById("settings-button").click()');
    await setSwitch('Hold Alt to arrange', true);
    await run(overlay, 'window.multiview.closeModal()');
    holdAlt('keyDown');
    await record('alt held: tiles covered', interactiveNow);
    holdAlt('keyUp');
    await record('alt let go: tiles played again', interactiveNow);
    await run(overlay, 'document.getElementById("settings-button").click()');
    await setSwitch('Hold Alt to arrange', false);
    await setSwitch('Interactive mode', false);
    await run(overlay, 'window.multiview.closeModal()');
    moveMouseOver(3);
    await record('interactive mode off', interactiveNow);
    await run(overlay, 'document.getElementById("settings-button").click()');
    await choose(0);
    await until(() => hasSlots(1));
    await run(overlay, 'window.multiview.closeModal()');
    questions.length = 0;

    // Closing the app.
    let quits = 0;
    const quit = app.quit;
    app.quit = () => { quits += 1; };
    const exitNow = async () => [await helpNow(), await run(overlay, 'document.querySelector(".modal.exit").outerHTML'), layoutNow().at(-1).bounds, quits];
    await run(overlay, 'document.getElementById("exit-button").click()');
    await record('exit open', exitNow);
    await run(overlay, 'document.querySelector(".exit-body .actions button").click()');
    await record('exit cancelled', exitNow);
    await run(overlay, 'document.getElementById("exit-button").click()');
    await run(overlay, 'document.querySelector(".exit-body .danger").click()');
    await record('exit confirmed', async () => quits);
    app.quit = quit;

    // Late errors.
    await wait(500);
    steps.errors = errors;
    fs.writeFileSync(process.env.SMOKE_OUTPUT, JSON.stringify(steps, null, 2));
    app.exit(0);
  } catch (error) {
    console.error('SMOKE FAILED', error, errors);
    app.exit(1);
  }
});
