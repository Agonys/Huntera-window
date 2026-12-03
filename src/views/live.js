// Live tab: character cards + drop log (newest first).
const $ = (id) => document.getElementById(id);
const charactersEl = $('characters');
const namesEl = $('names');
const rowsEl = $('rows');

const drops = new Map(); // drop id -> drop, oldest first
const groups = new Map(); // key -> one row: a single drop, or (merged) all drops of an item by a character
const dropCounts = new Map(); // character -> drops in the log
let characters = [];
let character = null; // filter: character name, or null = all

/* ---------- saved settings ---------- */

const STORE_KEY = 'live';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE_KEY)) ?? {}; } catch { /* defaults */ }
const settings = { merge: true, minOn: false, min: '1000', ...saved };
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch { /* not kept */ }
}

/* ---------- helpers ---------- */

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

const iconUrl = (id) => `item-icon://icon/${id}`;
const gp = (n) => `${Math.round(n).toLocaleString('en-US')} gp`;

/** "1000", "1_000", "1.5k", "2kk", "3m" -> number; anything else -> null. */
function parseAmount(text) {
  const m = text.trim().toLowerCase().replace(/[\s_,]/g, '').match(/^(\d+(?:\.\d+)?)(k{0,2}|m)$/);
  return m ? parseFloat(m[1]) * { '': 1, k: 1e3, kk: 1e6, m: 1e6 }[m[2]] : null;
}

function when(ms) {
  const d = new Date(ms);
  const time = d.toLocaleTimeString('en-GB');
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString('en-CA')} ${time}`;
}

/* ---------- drop log ---------- */

const keyOf = (d) => (settings.merge ? `${d.character}\t${d.itemId}\t${d.name}` : d.id);

function makeGroup(drop) {
  const row = el('div', 'row');
  const img = el('img');
  img.alt = '';
  img.dataset.item = drop.itemId;
  img.addEventListener('error', () => img.classList.add('missing')); // not captured yet
  img.addEventListener('load', () => img.classList.remove('missing'));
  img.loading = 'lazy';
  img.src = iconUrl(drop.itemId);
  const item = el('span', 'item', drop.name);
  const qty = el('b');
  item.append(qty);
  const value = el('span', 'value');
  const time = el('span', 'when');
  const from = el('span', 'from');
  row.append(img, item, value, from, el('span', 'who', drop.character), time);
  return { row, qty, value, time, from, monsters: new Map(), last: drop, count: 0, drops: 0, sum: 0 };
}

function paintGroup(g) {
  const { last } = g;
  g.qty.textContent = g.count > 1 ? `×${g.count.toLocaleString('en-US')}` : '';
  g.value.textContent = last.value == null ? '–' : gp(g.sum);
  g.value.title = last.value == null ? 'No price' : `${gp(last.value)} each`;
  // Merged rows: the monsters it came from, most drops first.
  const monsters = [...g.monsters].sort((a, b) => b[1] - a[1]);
  g.from.textContent = monsters.map(([name]) => name).join(', ') || '–';
  g.from.title = monsters.map(([name, n]) => `${name}: ${n}`).join('\n');
  g.row.style.setProperty('--price', last.color ?? 'transparent');
  g.row.classList.toggle('priced', !!last.color);
  g.time.textContent = when(last.at);
  g.time.title = new Date(last.at).toLocaleString('en-CA', { hour12: false });
}

function tally(g, drop, sign) {
  g.count += sign * drop.count;
  g.drops += sign;
  if (drop.monster) {
    const n = (g.monsters.get(drop.monster) ?? 0) + sign;
    if (n > 0) g.monsters.set(drop.monster, n);
    else g.monsters.delete(drop.monster);
  }
  g.sum += sign * drop.count * (drop.value ?? 0);
}

/** Add to the rows, oldest first; rows that got a drop move to the top. */
function addRows(list) {
  const touched = new Set();
  for (const drop of list) {
    const key = keyOf(drop);
    let g = groups.get(key);
    if (!g) groups.set(key, g = makeGroup(drop));
    g.last = drop;
    tally(g, drop, 1);
    touched.delete(g); // keep the order of the latest drop
    touched.add(g);
  }
  const fragment = document.createDocumentFragment();
  for (const g of touched) {
    paintGroup(g);
    g.row.hidden = !matches(g);
    fragment.prepend(g.row);
  }
  rowsEl.prepend(fragment);
}

function addDrops(list) {
  for (const drop of list) {
    drops.set(drop.id, drop);
    dropCounts.set(drop.character, (dropCounts.get(drop.character) ?? 0) + 1);
  }
  addRows(list);
}

function removeOlderThan(id) {
  const touched = new Set();
  for (const [dropId, drop] of drops) {
    if (dropId >= id) break;
    drops.delete(dropId);
    const n = dropCounts.get(drop.character) - 1;
    if (n > 0) dropCounts.set(drop.character, n);
    else dropCounts.delete(drop.character);
    const key = keyOf(drop);
    const g = groups.get(key);
    tally(g, drop, -1);
    if (g.drops > 0) touched.add(g);
    else { touched.delete(g); g.row.remove(); groups.delete(key); }
  }
  touched.forEach(paintGroup);
}

function rebuildRows() {
  rowsEl.replaceChildren();
  groups.clear();
  addRows([...drops.values()]);
}

/* ---------- filters ---------- */

function matches({ last, monsters }) {
  if (character !== null && last.character !== character) return false;
  if (settings.minOn) {
    const min = parseAmount(settings.min);
    if (min !== null && !(last.value >= min)) return false;
  }
  const text = $('search').value.trim().toLowerCase();
  return !text || last.name.toLowerCase().includes(text) || [...monsters.keys()].some((m) => m.toLowerCase().includes(text));
}

function applyFilters() {
  for (const g of groups.values()) g.row.hidden = !matches(g);
  renderFilters();
}

let namesKey = '';
function renderFilters() {
  const names = [...new Set([...characters.flatMap((c) => (c ? [c.name] : [])), ...dropCounts.keys()])];
  if (character !== null && !names.includes(character)) { character = null; applyFilters(); return; }

  const key = JSON.stringify([names, character]);
  if (key !== namesKey) { // otherwise keep the buttons, so clicks aren't lost
    namesKey = key;
    namesEl.replaceChildren(...[null, ...names].map((name) => {
      const b = el('button', null, name ?? 'All');
      b.setAttribute('aria-pressed', String(character === name));
      b.addEventListener('click', () => { character = name; applyFilters(); });
      return b;
    }));
  }

  let shown = 0;
  let sum = 0;
  for (const g of groups.values()) {
    if (g.row.hidden) continue;
    shown += g.drops;
    sum += g.sum;
  }
  $('total').textContent = `${shown.toLocaleString('en-US')} drops · ${gp(sum)}`;
  $('none').hidden = shown > 0;
  $('none').textContent = drops.size ? 'No drops match the filters.' : 'No drops yet.';
}

function toggle(id, key, onChange) {
  const b = $(id);
  const paint = () => b.setAttribute('aria-pressed', String(settings[key]));
  b.addEventListener('click', () => { settings[key] = !settings[key]; save(); paint(); onChange(); });
  paint();
}
toggle('merge', 'merge', () => { rebuildRows(); renderFilters(); });
toggle('min-on', 'minOn', applyFilters);

function paintMin() { $('min').setAttribute('aria-invalid', String(parseAmount(settings.min) === null)); }
$('min').value = settings.min;
$('min').addEventListener('input', () => { settings.min = $('min').value; save(); paintMin(); applyFilters(); });
paintMin();
$('search').addEventListener('input', applyFilters);

/* ---------- characters ---------- */

/** A bar with text on it. `old` (the same bar before) is updated in place, so its width animates. */
function vital(old, cls, percent, center, left, right) {
  const e = old ?? el('div');
  if (!old) e.append(el('div', 'fill'), el('span', 'left'), el('span'), el('span', 'right'));
  e.className = `vital ${cls}`;
  const [fill, l, c, r] = e.children;
  fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  l.textContent = left;
  c.textContent = center;
  r.textContent = right;
  return e;
}
const ratio = (n, max) => (max > 0 ? (n / max) * 100 : 0);
const regen = (n) => (n > 0 ? `+${n}` : '');

/** [state class, label] */
function status(c) {
  if (!c.online) return ['offline', 'Disconnected'];
  if (c.dead) return ['dead', 'Dead'];
  if (c.activity) return ['busy', c.activity];
  return ['idle', 'Idle'];
}

const STAMINA_LOW_MIN = 180; // same as the game: under 3 h
const STAMINA_MAX_MIN = 720; // 12 h
const oz = (weight) => (weight / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
const hours = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

/** "~123,400 XP/h · level in 2h 05m"; "~" = counted by us, not by the Hunt Analyzer. */
function rate(c) {
  if (c.expHour == null) return '';
  const approx = c.expEstimated ? '~' : '';
  const m = c.levelMin;
  const left = m == null || m >= 6000 ? '' : ` · level in ${m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`}`;
  const e = el('span', 'small rate', `${approx}${c.expHour.toLocaleString('en-US')} XP/h${left}`);
  e.title = c.expEstimated ? 'Estimated from the experience gained in this hunt' : 'From the Hunt Analyzer';
  return e;
}

const cards = []; // per slot: { name, card, bars, shown }; kept while the same character is in it
function characterCard(c, i) {
  if (!c) {
    cards[i] = null;
    return el('div', 'card empty', `Slot ${i + 1}: not in game`);
  }
  const kept = cards[i]?.name === c.name ? cards[i] : null;
  const bars = kept?.bars ?? {};
  const card = kept?.card ?? el('div');
  const [state, label] = status(c);
  card.className = `card ${state}`;
  const line = (cls, ...children) => {
    const e = el('div', `line ${cls}`);
    e.append(...children);
    return e;
  };
  const badge = el('span', 'badge', label);
  badge.title = label;
  const hp = ratio(c.health, c.maxHealth);
  bars.hp = vital(bars.hp, hp < 30 ? 'hp low' : 'hp', hp, `${c.health} / ${c.maxHealth}`, '', regen(c.healthRegen));
  bars.mana = vital(bars.mana, 'mana', ratio(c.mana, c.maxMana), `${c.mana} / ${c.maxMana}`, '', regen(c.manaRegen));
  bars.exp = vital(bars.exp, 'exp', c.percent, '', `Lv ${c.level}`, `${c.percent.toFixed(1)}%`);
  bars.stamina = c.stamina == null ? null : vital(bars.stamina, c.stamina < STAMINA_LOW_MIN ? 'stamina low' : 'stamina',
    ratio(c.stamina, STAMINA_MAX_MIN), '', 'Stamina', `${hours(c.stamina)}h`);
  bars.capacity = c.capacity == null || c.carried == null ? null : vital(bars.capacity, 'capacity', ratio(c.carried, c.capacity), '', 'Capacity',
    `${oz(c.capacity - c.carried)} oz free`);
  if (bars.capacity) {
    // The game's own colour: green when empty, red when full.
    const full = Math.min(1, c.carried / Math.max(1, c.capacity));
    bars.capacity.style.setProperty('--fill', `hsl(${(131.4 - 142.8 * full).toFixed(1)}, 54%, 40%)`);
    bars.capacity.title = `Carrying ${oz(c.carried)} of ${oz(c.capacity)} oz`;
  }
  const shown = [bars.hp, bars.mana, bars.exp, bars.stamina, bars.capacity].filter(Boolean);

  const head = line('', el('span', 'name', c.name), el('span', 'level', c.vocation));
  const foot = line('foot', badge, rate(c));
  if (kept && kept.shown.every((b, n) => b === shown[n]) && kept.shown.length === shown.length) {
    // The bars must stay in the document: moving them would cancel the animation.
    card.firstChild.replaceWith(head);
    card.lastChild.replaceWith(foot);
  } else {
    card.replaceChildren(head, ...shown, foot);
  }
  cards[i] = { name: c.name, card, bars, shown };
  return card;
}

let charactersKey = '';
function renderCharacters() {
  const key = JSON.stringify(characters);
  if (key === charactersKey) return;
  charactersKey = key;
  characters.forEach((c, i) => {
    const card = characterCard(c, i);
    const at = charactersEl.children[i];
    if (!at) charactersEl.append(card);
    else if (at !== card) at.replaceWith(card);
  });
  while (charactersEl.children.length > characters.length) charactersEl.lastChild.remove();
}

/* ---------- gold ---------- */

let goldKey = '';
function renderGold() {
  const list = characters.filter((c) => c && c.gold !== null);
  const key = JSON.stringify(list.map((c) => [c.name, c.gold, c.loot, c.waste, c.balance, c.balanceEstimated, c.balanceEstimate, c.unsold, c.lootGold, c.lootItems]));
  if (key === goldKey) return;
  goldKey = key;
  const sum = (of) => list.reduce((n, c) => n + of(c), 0);
  const line = (cls, label, value) => {
    const e = el('div', `line ${cls}`);
    e.append(el('span', null, label), el('span', null, value));
    return e;
  };
  // '–' = not in a hunt; '~' = at least partly counted by us, not by the Hunt Analyzer.
  const huntLine = (label, n, approx, cls = '') => {
    const e = line('', label, n === null ? '–' : `${approx ? '~' : ''}${gp(n)}`);
    if (n) e.lastChild.className = cls;
    return e;
  };
  const balanceLine = (n, approx) => {
    const e = huntLine('Balance', n, approx, n > 0 ? 'gain' : 'loss');
    e.classList.add('balance');
    if (n > 0) e.lastChild.textContent = `${approx ? '~' : ''}+${gp(n)}`;
    return e;
  };
  // Supplies and coins go through the gold itself, so only unsold loot is added to it.
  const total = (c) => c.gold + c.unsold;
  const hunting = list.filter((c) => c.balance !== null);
  const approx = hunting.some((c) => c.balanceEstimated);
  const huntSum = (of) => (hunting.length ? hunting.reduce((n, c) => n + of(c), 0) : null);
  $('gold').replaceChildren(
    el('h2', null, 'Total gold (current + unsold hunt loot)'),
    el('div', 'sum', `${approx ? '~' : ''}${gp(sum(total))}`),
    line('', 'Current', gp(sum((c) => c.gold))),
    huntLine('Profit', huntSum((c) => c.loot), approx),
    huntLine('Waste', huntSum((c) => c.waste), approx, 'loss'),
    balanceLine(huntSum((c) => c.balance), approx),
    el('div', 'note', list.length ? `${list.length} of ${characters.length} characters in game` : 'No character in game'),
    ...list.map((c) => {
      const e = el('div', 'who');
      const balance = balanceLine(c.balance, c.balanceEstimated);
      if (c.balance !== null && !c.balanceEstimated) balance.title = `From the Hunt Analyzer. Our estimate: ${gp(c.balanceEstimate)}`;
      e.append(line('main', c.name, `${c.balanceEstimated ? '~' : ''}${gp(total(c))}`), line('', 'Current', gp(c.gold)),
        huntLine('Profit', c.loot, c.balanceEstimated), huntLine('Waste', c.waste, c.balanceEstimated, 'loss'), balance,
        line('', 'Session Loot (not counted)', gp(c.lootGold + c.lootItems)));
      return e;
    }),
  );
}

/* ---------- updates ---------- */

window.live.onCharacters((list) => {
  const names = (l) => l.map((c) => c?.name).join('\t');
  const changed = names(list) !== names(characters);
  characters = list;
  renderCharacters();
  renderGold();
  if (changed) renderFilters();
});

window.live.onUpdate((update) => {
  characters = update.characters;
  if (update.full) {
    drops.clear();
    dropCounts.clear();
    rowsEl.replaceChildren();
    groups.clear();
  }
  // A drop already in the list (sent by the full update) is skipped.
  addDrops(update.drops.filter((d) => !drops.has(d.id)));
  removeOlderThan(update.oldest);
  // Icons captured just now: load them again in rows that had none.
  for (const id of update.icons) {
    for (const img of rowsEl.querySelectorAll(`img[data-item="${id}"]`)) img.src = `${iconUrl(id)}?new`;
  }
  renderCharacters();
  renderGold();
  renderFilters();
});
