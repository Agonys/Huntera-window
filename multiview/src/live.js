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
  row.append(img, item, value, el('span', 'who', drop.character), time);
  return { row, qty, value, time, last: drop, count: 0, drops: 0, sum: 0 };
}

function paintGroup(g) {
  const { last } = g;
  g.qty.textContent = g.count > 1 ? `×${g.count.toLocaleString('en-US')}` : '';
  g.value.textContent = last.value == null ? '–' : gp(g.sum);
  g.value.title = last.value == null ? 'No price' : `${gp(last.value)} each`;
  g.row.style.setProperty('--price', last.color ?? 'transparent');
  g.row.classList.toggle('priced', !!last.color);
  g.time.textContent = when(last.at);
  g.time.title = new Date(last.at).toLocaleString('en-CA', { hour12: false });
}

function tally(g, drop, sign) {
  g.count += sign * drop.count;
  g.drops += sign;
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

function matches({ last }) {
  if (character !== null && last.character !== character) return false;
  if (settings.minOn) {
    const min = parseAmount(settings.min);
    if (min !== null && !(last.value >= min)) return false;
  }
  const text = $('search').value.trim().toLowerCase();
  return !text || last.name.toLowerCase().includes(text);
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

function bar(cls, percent) {
  const track = el('div', `track ${cls}`);
  const fill = el('div', 'fill');
  fill.style.width = `${percent}%`;
  track.append(fill);
  return track;
}

/** [state class, label] */
function status(c) {
  if (!c.online) return ['offline', 'Disconnected'];
  if (c.dead) return ['dead', 'Dead'];
  if (c.activity) return ['busy', c.activity];
  return ['idle', 'Idle'];
}

const STAMINA_LOW_MIN = 180; // same as the game: under 3 h
const hours = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

let charactersKey = '';
function renderCharacters() {
  const key = JSON.stringify(characters);
  if (key === charactersKey) return;
  charactersKey = key;
  charactersEl.replaceChildren(...characters.map((c, i) => {
    if (!c) return el('div', 'card empty', `Slot ${i + 1}: not in game`);
    const [state, label] = status(c);
    const card = el('div', `card ${state}`);
    const line = (cls, ...children) => {
      const e = el('div', `line ${cls}`);
      e.append(...children);
      return e;
    };
    const stamina = el('span', c.stamina != null && c.stamina < STAMINA_LOW_MIN ? 'low' : null,
      c.stamina == null ? '' : `Stamina ${hours(c.stamina)}`);
    const badge = el('span', 'badge', label);
    badge.title = label;
    const percent = c.maxHealth > 0 ? Math.min(100, Math.max(0, (c.health / c.maxHealth) * 100)) : 0;
    card.append(
      line('', el('span', 'name', c.name), el('span', 'level', `Level ${c.level}`)),
      line('small', el('span', null, c.vocation), el('span', null, `${c.percent.toFixed(1)}% to ${c.level + 1}`)),
      bar('exp', c.percent),
      line('small', el('span', null, `HP ${c.health.toLocaleString('en-US')} / ${c.maxHealth.toLocaleString('en-US')}`), stamina),
      bar(percent < 30 ? 'hp low' : 'hp', percent),
      badge,
    );
    return card;
  }));
}

/* ---------- updates ---------- */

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
  renderFilters();
});
