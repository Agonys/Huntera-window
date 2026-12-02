// Live tab: character cards + drop log (newest first).
const charactersEl = document.getElementById('characters');
const filtersEl = document.getElementById('filters');
const rowsEl = document.getElementById('rows');
const noneEl = document.getElementById('none');

const rows = new Map(); // drop id -> { row, drop }, oldest first
const dropCounts = new Map(); // character -> rows in the log
let characters = [];
let filter = null; // character name, or null = all

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

const iconUrl = (id) => `item-icon://icon/${id}`;

function when(ms) {
  const d = new Date(ms);
  const time = d.toLocaleTimeString('en-GB');
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString('en-CA')} ${time}`;
}

function makeRow(drop) {
  const row = el('div', 'row');
  const img = el('img');
  img.alt = '';
  img.dataset.item = drop.itemId;
  img.addEventListener('error', () => img.classList.add('missing')); // not captured yet
  img.addEventListener('load', () => img.classList.remove('missing'));
  img.loading = 'lazy';
  img.src = iconUrl(drop.itemId);
  const item = el('span', 'item', drop.name);
  if (drop.count > 1) item.append(el('b', null, `×${drop.count}`));
  const time = el('span', 'when', when(drop.at));
  time.title = new Date(drop.at).toLocaleString('en-CA', { hour12: false });
  row.append(img, item, el('span', 'who', drop.character), time);
  row.hidden = filter !== null && drop.character !== filter;
  return row;
}

function countDrop(name, by) {
  const n = (dropCounts.get(name) ?? 0) + by;
  if (n > 0) dropCounts.set(name, n);
  else dropCounts.delete(name);
}

function addDrops(drops) {
  const fragment = document.createDocumentFragment();
  for (const drop of drops) {
    const row = makeRow(drop);
    rows.set(drop.id, { row, drop });
    countDrop(drop.character, 1);
    fragment.prepend(row);
  }
  rowsEl.prepend(fragment);
}

function removeOlderThan(id) {
  for (const [key, { row, drop }] of rows) {
    if (key >= id) break;
    row.remove();
    rows.delete(key);
    countDrop(drop.character, -1);
  }
}

function renderCharacters() {
  charactersEl.replaceChildren(...characters.map((c, i) => {
    if (!c) return el('div', 'card empty', `Slot ${i + 1}: not in game`);
    const card = el('div', 'card');
    const top = el('div', 'line');
    top.append(el('span', 'name', c.name), el('span', 'level', `Level ${c.level}`));
    const info = el('div', 'line small');
    info.append(el('span', null, c.vocation), el('span', null, `${c.percent.toFixed(1)}% to ${c.level + 1}`));
    const track = el('div', 'track');
    const fill = el('div', 'fill');
    fill.style.width = `${c.percent}%`;
    track.append(fill);
    card.append(top, info, track);
    return card;
  }));
}

let filtersKey = '';
function renderFilters() {
  const names = [...new Set([...characters.flatMap((c) => (c ? [c.name] : [])), ...dropCounts.keys()])];
  if (filter !== null && !names.includes(filter)) setFilter(null);
  const shown = filter === null ? rows.size : dropCounts.get(filter) ?? 0;
  noneEl.hidden = shown > 0;

  const key = JSON.stringify([names, filter]);
  if (key !== filtersKey) { // keep the buttons while only the total changes, so clicks aren't lost
    filtersKey = key;
    filtersEl.replaceChildren(...[null, ...names].map((name) => {
      const b = el('button', null, name ?? 'All');
      b.setAttribute('aria-pressed', String(filter === name));
      b.addEventListener('click', () => { setFilter(name); renderFilters(); });
      return b;
    }), Object.assign(el('span'), { id: 'total' }));
  }
  document.getElementById('total').textContent = `${shown} drops`;
}

function setFilter(name) {
  filter = name;
  for (const { row, drop } of rows.values()) row.hidden = name !== null && drop.character !== name;
}

window.live.onUpdate((update) => {
  characters = update.characters;
  if (update.full) {
    rowsEl.replaceChildren();
    rows.clear();
    dropCounts.clear();
  }
  // A drop already in the list (sent by the full update) is skipped.
  addDrops(update.drops.filter((d) => !rows.has(d.id)));
  removeOlderThan(update.oldest);
  // Icons captured just now: load them again in rows that had none.
  for (const id of update.icons) {
    for (const img of rowsEl.querySelectorAll(`img[data-item="${id}"]`)) img.src = `${iconUrl(id)}?new`;
  }
  renderCharacters();
  renderFilters();
});
