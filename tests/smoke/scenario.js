// Runs inside the fake game page (as a function body): clicks through every tweak and
// returns what happened, step by step.
const steps = {};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const find = (selector) => document.querySelector(selector);
const html = (selector) => find(selector).outerHTML;
const recorder = createRecorder({ steps, expectedSteps, isExpected });
const record = (name, read, settleMs = 150) => recorder.record(name, read, settleMs);
const recordUnchanged = (name, read, settleMs = 150) => recorder.recordAfter(name, read, settleMs);
const mouse = (target, type, init = {}) => target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, ...init }));
const pointer = (target, type, init = {}) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, ...init }));
const type = (input, value) => {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

fake.emit({ type: 'hello' });
for (let i = 0; i < 100 && !(window.huntera?.auctionPrice); i++) {
  await wait(100);
  fake.emit({ type: 'hello' });
}
await wait(500);

await record('api', () => Object.keys(window.huntera).sort());
await record('rules', () => [...document.getElementById('huntera-tm-style').sheet.cssRules].map((rule) => rule.cssText).sort());
await record('header', () => html('app-game-shell'));
await record('inventory', () => html('.inventory-window'));
await record('shop', () => html('.shop-window'));
await record('chat', () => html('.chat-panel'));
await record('loot list', () => html('.hunt-loot'));
await record('options', () => html('.options-settings'));

// Dispatch by middle click.
for (const selector of ['[data-pack="0"]', '[data-pack="1"]', '[data-equip="head"]', '[data-pack="2"]']) {
  mouse(find(selector), 'mousedown', { button: 1 });
  mouse(find(selector), 'auxclick', { button: 1, clientX: 50, clientY: 60 });
}
await recordUnchanged('dispatch', () => ({ calls: fake.calls.splice(0), toasts: [...document.body.children].filter((e) => e.style.zIndex === '999999').map((e) => e.textContent) }), 50);

// Trade window.
find('#nav-store').addEventListener('click', () => { find('.trade-window').hidden = false; });
for (const tab of document.querySelectorAll('.trade-tab')) {
  tab.addEventListener('click', () => {
    for (const other of document.querySelectorAll('.trade-tab')) other.classList.toggle('active', other === tab);
  });
}
find('#nav-store').click();
await record('npc tab', () => html('.trade-window'));
find('#tm-nav-auction').click();
await record('auction tab', () => html('.trade-window'));
find('.trade-window').hidden = true;
await wait(50);
find('.trade-tab[data-tab="store"]').click();
find('#tm-nav-auction').click();
await record('auction tab from closed', () => html('.trade-window'));

// Options tab.
find('#options-tab-tm-tweaks').click();
find('#options-panel-tm-tweaks .options-switch').click();
await record('options open', () => ({ html: html('.options-settings'), root: document.documentElement.className }));
const simpleIconsSwitch = [...document.querySelectorAll('#options-panel-tm-tweaks .options-setting')].find((row) => row.textContent.includes('Simple icons')).querySelector('.options-switch');
const navIcon = () => ({ content: getComputedStyle(find('#nav-character img.nav-glyph-art')).content.slice(0, 60), root: document.documentElement.className, saved: localStorage.getItem('tm-huntera-simple-nav-icons') });
simpleIconsSwitch.click();
await record('simple icons on', navIcon);
simpleIconsSwitch.click();
await record('simple icons off', navIcon);
find('.options-tabs button').click();
await record('options closed', () => html('.options-settings'));

// Loot list.
const select = find('select.hunt-loot-dispatch');
const changes = [];
select.addEventListener('change', () => changes.push(select.value));
find('.tm-dispatch-seg [data-value="sell"]').click();
find('.tm-dispatch-seg [data-value="depot"]').click();
find('.tm-dispatch-seg [data-value="depot"]').click();
find('.tm-dispatch-seg [data-value="guild"]').click();
find('.hunt-loot-entry').click();
await record('loot list clicks', () => ({ changes, taken: find('.hunt-loot-auto').checked, html: html('.hunt-loot') }));
select.value = 'sell';
await record('loot list re-sync', () => html('.tm-dispatch-seg'), 700);

// Last hunt report.
find('.hunt-report-body').innerHTML = `
  <div class="summary">summary</div>
  <details class="hunt-report-section"><summary><span>Monsters</span></summary><div class="hunt-report-kill">Golem</div></details>
  <details class="hunt-report-section"><summary><span>Damage dealt</span></summary><div class="hunt-report-bar"></div></details>
  <details class="hunt-report-section" open><summary><span>Loot</span></summary><div class="hunt-report-section-body"><div class="hunt-report-item"><canvas></canvas><span class="hunt-report-item-name">gold coin</span><span class="hunt-report-item-count">3.27k</span><span class="hunt-report-item-value">3.27k</span></div></div></details>
  <details class="hunt-report-section" open><summary><span>???</span></summary><div class="hunt-report-section-body"><div class="hunt-report-item"><span class="hunt-report-item-name">rune</span><span class="hunt-report-item-count">1.5k</span><span class="hunt-report-item-value">3M</span></div></div></details>`;
await record('report', () => html('.hunt-report-window'));
find('.tm-report-mode').click();
await record('report columns', () => html('.hunt-report-window'));
find('.tm-report-mode').click();
await record('report back', () => html('.hunt-report-window'));

// Collapsing windows.
find('.chat-panel .tm-collapse-btn').click();
mouse(find('.loot-window header'), 'dblclick');
await record('collapsed', () => [html('.chat-panel'), html('.loot-window')]);
mouse(find('.loot-window header'), 'dblclick');

// Twitch.
find('.twitch-close').addEventListener('click', () => { find('.twitch-window').hidden = true; });
find('.twitch-window').hidden = false;
await record('twitch opened by itself', () => find('.twitch-window').hidden);
pointer(find('#nav-twitch'), 'pointerdown');
find('.twitch-window').hidden = false;
await recordUnchanged('twitch opened by a click', () => find('.twitch-window').hidden);

// Adventures scroll.
const adventures = find('.adventure-window');
adventures.hidden = false;
await wait(900);
find('.hunt-list').scrollTop = 200;
await wait(500);
adventures.hidden = true;
await wait(100);
find('.hunt-list').scrollTop = 0;
adventures.hidden = false;
await record('adventures scroll', () => find('.hunt-list').scrollTop, 800);

// Price highlights.
find('.tm-price-open').click();
await record('price window', () => html('.tm-price-window'), 400);
find('.tm-price-add').click();
let rows = document.querySelectorAll('.tm-price-rule');
let inputs = rows[1].querySelectorAll('input[type="text"]');
type(inputs[0], '10k');
type(inputs[1], 'junk');
await record('price rule added', () => [html('.tm-price-window'), html('.inventory-window')], 400);
type(inputs[1], '2kk');
inputs[1].dispatchEvent(new Event('blur'));
const color = rows[1].querySelector('input[type="color"]');
type(color, '#ff0000');
await record('price rule edited', () => [html('.tm-price-window'), html('.inventory-window'), inputs[1].value], 400);
const source = find('.tm-alert select');
source.value = source.options[2].value;
source.dispatchEvent(new Event('change'));
await record('alert linked to a rule', () => html('.tm-alert'), 300);
const duration = find('.tm-alert-grid > input:last-of-type');
type(duration, '100');
await record('alert duration invalid', () => html('.tm-alert'));
type(duration, '60000');
// Drag the second rule above the first.
const handle = rows[1].querySelector('.tm-price-handle');
pointer(handle, 'pointerdown', { button: 0, pointerId: 1 });
pointer(handle, 'pointermove', { clientY: 0, pointerId: 1 });
pointer(handle, 'pointerup', { pointerId: 1 });
await record('rules reordered', () => [html('.tm-price-window'), window.huntera.priceRules.map((rule) => [rule.min, rule.max, rule.color])], 400);
const header = find('.tm-price-window > header');
pointer(header, 'pointerdown', { button: 0, clientX: 600, clientY: 110 });
pointer(window, 'pointermove', { clientX: 500, clientY: 150 });
pointer(window, 'pointerup', {});
await record('price window moved', () => find('.tm-price-window').style.cssText, 400);
find('.tm-price-del').click();
await record('rule removed', () => html('.tm-price-window'), 400);
find('.tm-price-window > header button').click();
await record('price window closed', () => [find('.tm-price-window').hidden, html('.inventory-window header')], 400);

// Drops.
const enabled = find('.tm-alert input[type="checkbox"]');
type(find('.tm-alert-grid input[inputmode="numeric"]'), '1k');
fake.emit({ type: 'creature-appear', creature: { kind: 'monster', id: 51, name: 'Golem' } });
fake.emit({ type: 'creature-health', id: 51, healthPercent: 0 });
fake.emit({ type: 'loot-drop', item: { ...fake.items.sword, uid: 90 } });
fake.state.loot = [{ ...fake.items.gem, uid: 91, count: 2 }];
fake.emit({ type: 'loot-add', item: { ...fake.items.gem, uid: 91, count: 2 } });
fake.emit({ type: 'loot-add', item: { ...fake.items.gem, uid: 91, count: 5 } });
fake.emit({ type: 'loot-drop', item: { uid: 92, itemId: 3031, count: 40, name: 'gold coin' } });
fake.state.gold = 12300;
fake.emit({ type: 'inventory-delta', gold: 12300 });
fake.emit({ type: 'creature-say', kind: 'spell', id: 7, itemId: 7643 });
fake.emit({ type: 'experience-gain', playerId: 7, value: 500 });
await record('drop alerts', () => html('.tm-drop-stack'), 800);
for (let i = 0; i < 4; i++) window.huntera.testDropAlert();
await recordUnchanged('drop alert limit', () => find('.tm-drop-stack').children.length);
find('.tm-drop-dismiss').click();
await record('drop alert dismissed', () => find('.tm-drop-stack').children.length, 500);
// From here on the golem's death is too long ago to be a drop's source (DEATH_WINDOW_MS).
await wait(1600);
enabled.click();
fake.emit({ type: 'loot-drop', item: { ...fake.items.sword, uid: 93 } });
await recordUnchanged('drop alerts off', () => [find('.tm-drop-stack').children.length, html('.tm-alert')]);

// Window positions: a window the game doesn't save opens where it was moved to.
const party = find('.party-window');
const partyNow = () => ({ left: party.style.left, top: party.style.top, transform: party.style.transform });
const moveParty = (left, top) => {
  pointer(find('.party-window header span'), 'pointerdown', { button: 0 });
  Object.assign(party.style, { left: `${left}px`, top: `${top}px` });
  pointer(window, 'pointerup', { button: 0 });
};
party.hidden = false;
await record('party opened by the game', partyNow);
moveParty(100, 300);
await wait(200);
party.hidden = true;
Object.assign(party.style, { left: '600px', top: '50px' });
await wait(100);
party.hidden = false;
await record('party opens where it was moved', partyNow, 800);
pointer(find('.party-window .party-close'), 'pointerdown', { button: 0 });
pointer(window, 'pointerup', { button: 0 });
await recordUnchanged('a click on a header button saves nothing', partyNow, 300);
party.hidden = true;

// The inventory too: the game restores it in pixels, which don't fit another view size.
const inventory = find('.inventory-window');
const inventoryNow = () => {
  const rect = inventory.getBoundingClientRect();

  return { rightGap: Math.round(innerWidth - rect.right), top: Math.round(rect.top) };
};
pointer(find('.inventory-window header span'), 'pointerdown', { button: 0 });
Object.assign(inventory.style, { left: `${innerWidth - 310}px`, top: '20px' });
pointer(window, 'pointerup', { button: 0 });
await wait(200);
inventory.hidden = true;
Object.assign(inventory.style, { left: '100px', top: '100px' });
await wait(100);
inventory.hidden = false;
await record('inventory opens at its share, not the game pixels', inventoryNow, 800);

// Battle list: monsters in view, most health first.
const battleList = () => {
  const element = find('.tm-battle-list-window');

  return {
    hidden: element.hidden,
    navPressed: find('#tm-nav-battle-list').getAttribute('aria-pressed'),
    count: element.querySelector('.tm-battle-count').textContent,
    empty: !element.querySelector('.tm-battle-empty').hidden,
    rows: [...element.querySelectorAll('.tm-battle-row')].map((row) => [row.textContent, row.querySelector('.tm-battle-fill').style.width, row.querySelector('.tm-battle-fill').dataset.level, row.title]),
  };
};
find('#tm-nav-battle-list').click();
await record('battle list open', battleList);
fake.emit({ type: 'creature-appear', creature: { kind: 'player', id: 7, name: 'Fiflok', healthPercent: 100, position: { x: 100, y: 100, z: 7 } } });
fake.emit({ type: 'creature-appear', creature: { kind: 'monster', id: 60, name: 'Leaf Golem', healthPercent: 40, position: { x: 103, y: 100, z: 7 } } });
fake.emit({ type: 'creature-appear', creature: { kind: 'monster', id: 61, name: 'Amazon', healthPercent: 90, position: { x: 98, y: 97, z: 7 } } });
fake.emit({ type: 'creature-appear', creature: { kind: 'monster', id: 62, name: 'Amazon', healthPercent: 100, position: { x: 100, y: 100, z: 6 } } });
await record('battle list with monsters', battleList);
fake.emit({ type: 'creature-health', id: 60, healthPercent: 95 });
fake.emit({ type: 'creature-health', id: 50, healthPercent: 0 });
fake.emit({ type: 'creature-disappear', id: 61 });
fake.emit({ type: 'creature-move', id: 7, from: { x: 100, y: 100, z: 7 }, to: { x: 100, y: 100, z: 6 } });
await record('battle list after hits, deaths and stairs', battleList);
find('.tm-battle-list-window header button').click();
await record('battle list closed', battleList);
find('#tm-nav-battle-list').click();
await record('battle list opened again from the top bar', battleList);
const topNav = find('#top-nav');
const topNavPlace = [topNav.parentElement, topNav.nextSibling];
topNav.remove();
await record('battle list hidden without the top bar (login screens)', () => ({ hidden: find('.tm-battle-list-window').hidden, saved: localStorage.getItem('tm-huntera-battle-list') }));
topNavPlace[0].insertBefore(topNav, topNavPlace[1]);
await record('battle list back with the top bar', battleList);
// Dragged windows snap to edges within 8 px, like the game's own.
const dragHeader = (element, { toRightGap, toTop }) => {
  const header = element.querySelector('header');
  const windowRect = element.getBoundingClientRect();
  const x = header.getBoundingClientRect().left + 20;
  const y = header.getBoundingClientRect().top + 5;
  const endX = x + innerWidth - toRightGap - windowRect.right;
  const endY = y + toTop - windowRect.top;

  pointer(header, 'pointerdown', { button: 0, clientX: x, clientY: y });
  pointer(window, 'pointermove', { clientX: endX, clientY: endY });
  pointer(window, 'pointerup', { button: 0, clientX: endX, clientY: endY });
};
const battleWindowEdges = () => {
  const rect = find('.tm-battle-list-window').getBoundingClientRect();

  return { rightGap: Math.round(innerWidth - rect.right), top: Math.round(rect.top) };
};
dragHeader(find('.tm-battle-list-window'), { toRightGap: 30, toTop: 40 });
await record('battle list dragged away from the edges stays where dropped', battleWindowEdges);
dragHeader(find('.tm-battle-list-window'), { toRightGap: 5, toTop: 6 });
await record('battle list dragged near the edges snaps to them', battleWindowEdges);
find('#tm-nav-battle-list').click();
await record('battle list closed from the top bar', battleList);
// The golem's death must not be the source of the drops that follow (DEATH_WINDOW_MS).
await wait(1600);

await record('storage', () => Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])), 800);
return steps;
