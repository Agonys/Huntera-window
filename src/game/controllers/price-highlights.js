// Price highlights: colour inventory slots by item value.
//
// A "◈" button in the Inventory header opens a small window (styled like the
// inventory) with a list of rules: min – max gold → border colour. The first
// matching rule wins. Value = your Hunt Analyzer "Own value" for the item if
// set, otherwise the price for the mode the item is set to (Npc / Auction value;
// see itemValue). It's the unit value, not
// the stack total.
//
// Amounts accept 1000, 1_000, 1 000, 1k, 1.5k, 2kk, 3m. Empty min = 0 and
// also items with no price at all; empty max = no limit.
//
// The same window holds the "Valuable drop alert" settings (threshold: custom
// amount or linked to a rule's min; duration in ms). Alerts themselves are in
// drop-alerts.js; settings and rules live in core/price-rules.js.
import { css, onMutation } from '../core/dom.js';
import { game } from '../core/game.js';
import { itemForSlot, itemValue } from '../core/inventory.js';
import {
  priceState as state, pricesChanged, persistPrices as persist, onPricesChanged,
  ruleFor, alertRule, newRuleId, parseAmount, formatAmount,
} from '../core/price-rules.js';

const INV_SEL = 'section.inventory-window';
const SLOT_SEL = `${INV_SEL} .slot[data-pack], ${INV_SEL} .slot[data-satchel], ${INV_SEL} .slot[data-equip]`;
const WIN_CLASS = 'tm-price-window';
const OPEN_BTN_CLASS = 'tm-price-open';
const MARK_ATTR = 'data-tm-price';

/* ---------------- controller ---------------- */

export function priceHighlights() {
  css(`
    /* Highlighted slot: coloured border + soft inner glow. */
    ${INV_SEL} .slot[${MARK_ATTR}] {
      border-color: var(--tm-price-color) !important;
      box-shadow: inset 0 0 0 1px var(--tm-price-color), inset 0 0 8px color-mix(in srgb, var(--tm-price-color) 35%, transparent);
    }

    ${INV_SEL} header .${OPEN_BTN_CLASS} {
      margin-left: auto;
      margin-right: 6px;
      display: grid;
      place-items: center;
      width: 18px;
      height: 18px;
      padding: 0;
      background: none;
      border: 0;
      color: #c0caf5;
      font-size: .85rem;
      line-height: 1;
      cursor: pointer;
    }
    ${INV_SEL} header .${OPEN_BTN_CLASS}:hover,
    ${INV_SEL} header .${OPEN_BTN_CLASS}[aria-pressed="true"] { color: #7aa2f7; }

    /* Window: same look as the inventory. */
    .${WIN_CLASS} {
      position: absolute;
      z-index: 1150;
      width: 300px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      background: #1a1b26;
      border: 1px solid rgba(59, 66, 97, .85);
      border-radius: 6px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, .5);
      font-size: .8rem;
      color: #c0caf5;
      overflow: hidden;
    }
    .${WIN_CLASS}[hidden] { display: none; }
    .${WIN_CLASS} > header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: .25rem .6rem;
      background: rgba(36, 40, 59, .9);
      border-bottom: 1px solid rgba(59, 66, 97, .75);
      color: #7aa2f7;
      font-weight: 700;
      cursor: move;
      touch-action: none;
      user-select: none;
    }
    .${WIN_CLASS} > header button {
      display: grid;
      place-items: center;
      width: 18px;
      height: 18px;
      padding: 0;
      background: none;
      border: 0;
      color: #c0caf5;
      font-size: 1rem;
      line-height: 1;
      cursor: pointer;
    }
    .${WIN_CLASS} h3 {
      margin: 0;
      padding: .4rem .6rem;
      border-bottom: 1px solid rgba(59, 66, 97, .75);
      background: rgba(22, 22, 30, .75);
      color: #9aa5ce;
      font-size: .72rem;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .${WIN_CLASS} .tm-price-rules {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      max-height: 320px;
      overflow-y: auto;
    }
    .${WIN_CLASS} .tm-price-empty { padding: 6px; color: #565f89; text-align: center; }
    .${WIN_CLASS} .tm-price-rule {
      display: grid;
      grid-template-columns: 10px 26px minmax(0, 1fr) auto minmax(0, 1fr) 30px 18px;
      align-items: center;
      gap: 4px;
      padding: 3px 4px;
      border: 1px solid #3b4261;
      border-left: 3px solid var(--tm-price-color);
      border-radius: 4px;
      background: #16161e;
    }
    .${WIN_CLASS} .tm-price-rule.dragging {
      position: relative;
      z-index: 1;
      background: #1f2335;
      border-color: #7aa2f7;
      box-shadow: 0 4px 12px rgba(0, 0, 0, .45);
    }
    .${WIN_CLASS} .tm-price-rules.sorting { cursor: grabbing; user-select: none; }
    .${WIN_CLASS} .tm-price-handle {
      align-self: stretch;
      display: grid;
      place-items: center;
      color: #565f89;
      font-size: .85rem;
      line-height: 1;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .${WIN_CLASS} .tm-price-handle:hover { color: #c0caf5; }
    .${WIN_CLASS} .tm-price-rules.sorting .tm-price-handle { cursor: grabbing; }
    .${WIN_CLASS} .tm-price-rule input[type="color"] {
      width: 24px;
      height: 20px;
      padding: 0;
      border: 1px solid #3b4261;
      border-radius: 3px;
      background: none;
      cursor: pointer;
    }
    .${WIN_CLASS} .tm-price-rule input[type="color"]::-webkit-color-swatch-wrapper { padding: 1px; }
    .${WIN_CLASS} .tm-price-rule input[type="color"]::-webkit-color-swatch { border: 0; border-radius: 2px; }
    .${WIN_CLASS} .tm-price-rule input[type="text"] {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      padding: 2px 5px;
      border: 1px solid rgba(59, 66, 97, .9);
      border-radius: 3px;
      background: rgba(16, 20, 24, .72);
      color: #c0caf5;
      font: .75rem monospace;
      text-align: right;
    }
    .${WIN_CLASS} .tm-price-rule input[type="text"]:focus { outline: none; border-color: #7aa2f7; }
    .${WIN_CLASS} .tm-price-rule input.invalid { border-color: #f7768e; }
    .${WIN_CLASS} .tm-price-dash { color: #565f89; }
    .${WIN_CLASS} .tm-price-count { color: #9aa5ce; font: .7rem monospace; text-align: right; }
    .${WIN_CLASS} .tm-price-del {
      padding: 0;
      background: none;
      border: 0;
      color: #565f89;
      font-size: .9rem;
      line-height: 1;
      cursor: pointer;
    }
    .${WIN_CLASS} .tm-price-del:hover { color: #f7768e; }
    .${WIN_CLASS} footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px;
      border-top: 1px solid rgba(59, 66, 97, .75);
    }
    .${WIN_CLASS} .tm-price-note { color: #565f89; font-size: .68rem; line-height: 1.25; }
    .${WIN_CLASS} .tm-price-add {
      flex: none;
      padding: 3px 9px;
      border: 1px solid #3b4261;
      border-radius: 4px;
      background: #24283b;
      color: #c0caf5;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .${WIN_CLASS} .tm-price-add:hover { border-color: #7aa2f7; color: #7aa2f7; }

    /* Drop alert settings */
    .${WIN_CLASS} .tm-alert h3 {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid rgba(59, 66, 97, .75);
    }
    .${WIN_CLASS} .tm-alert h3 label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .${WIN_CLASS} .tm-alert h3 input { margin: 0; accent-color: #7aa2f7; cursor: pointer; }
    .${WIN_CLASS} .tm-alert-test {
      padding: 1px 7px;
      border: 1px solid #3b4261;
      border-radius: 3px;
      background: #24283b;
      color: #9aa5ce;
      font: inherit;
      font-size: .68rem;
      cursor: pointer;
    }
    .${WIN_CLASS} .tm-alert-test:hover { border-color: #7aa2f7; color: #7aa2f7; }
    .${WIN_CLASS} .tm-alert-grid {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
      gap: 5px 6px;
      padding: 6px 8px 8px;
    }
    .${WIN_CLASS} .tm-alert.off .tm-alert-grid { opacity: .45; }
    .${WIN_CLASS} .tm-alert-label { color: #9aa5ce; font-size: .72rem; }
    .${WIN_CLASS} .tm-alert-unit { color: #565f89; font: .72rem monospace; }
    .${WIN_CLASS} .tm-alert select,
    .${WIN_CLASS} .tm-alert input[type="text"] {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      height: 22px;
      padding: 2px 5px;
      border: 1px solid rgba(59, 66, 97, .9);
      border-radius: 3px;
      background: rgba(16, 20, 24, .72);
      color: #c0caf5;
      font: .75rem monospace;
    }
    .${WIN_CLASS} .tm-alert select { border-left: 3px solid var(--tm-alert-color); font-family: inherit; cursor: pointer; }
    .${WIN_CLASS} .tm-alert select option { background: #1a1b26; color: #c0caf5; }
    .${WIN_CLASS} .tm-alert input[type="text"] { text-align: right; }
    .${WIN_CLASS} .tm-alert input:disabled { color: #565f89; }
    .${WIN_CLASS} .tm-alert input:focus, .${WIN_CLASS} .tm-alert select:focus { outline: none; border-color: #7aa2f7; }
    .${WIN_CLASS} .tm-alert input.invalid { border-color: #f7768e; }
  `);

  /* ---------- painting ---------- */

  function paint() {
    const counts = new Map();
    if (!game.state) return counts;
    for (const slot of document.querySelectorAll(SLOT_SEL)) {
      const item = itemForSlot(slot);
      const rule = item ? ruleFor(itemValue(item.itemId)) : null;
      if (rule) {
        counts.set(rule, (counts.get(rule) ?? 0) + 1);
        if (!slot.hasAttribute(MARK_ATTR)) slot.setAttribute(MARK_ATTR, '');
        if (slot.style.getPropertyValue('--tm-price-color') !== rule.color) slot.style.setProperty('--tm-price-color', rule.color);
      } else if (slot.hasAttribute(MARK_ATTR)) {
        slot.removeAttribute(MARK_ATTR);
        slot.style.removeProperty('--tm-price-color');
      }
    }
    updateCounts(counts);
    return counts;
  }

  /* ---------- window ---------- */

  let win = null;
  let list = null;

  function updateCounts(counts) {
    if (!list) return;
    for (const row of list.children) {
      const rule = state.rules[row.dataset.index];
      if (!rule) continue;
      const el = row.querySelector('.tm-price-count');
      const text = `${counts.get(rule) ?? 0}×`;
      if (el && el.textContent !== text) el.textContent = text;
    }
  }

  const changed = pricesChanged; // saves + repaints + refreshes the alert section (see wiring)

  function amountInput(obj, key, placeholder, title) {
    const input = document.createElement('input');
    input.type = 'text';
    input.title = title;
    input.inputMode = 'numeric';
    input.placeholder = placeholder;
    input.value = formatAmount(obj[key]);
    input.addEventListener('input', () => {
      const v = parseAmount(input.value);
      input.classList.toggle('invalid', Number.isNaN(v));
      if (Number.isNaN(v)) return;
      obj[key] = v;
      changed();
    });
    input.addEventListener('blur', () => { if (!input.classList.contains('invalid')) input.value = formatAmount(obj[key]); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); e.stopPropagation(); });
    input.addEventListener('keyup', (e) => e.stopPropagation()); // don't move the character while typing
    return input;
  }

  // Drag a rule by its handle: the row moves live in the list, and the new
  // order is saved on release.
  function startSort(e, row) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const handle = e.currentTarget;
    try { handle.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
    row.classList.add('dragging');
    list.classList.add('sorting');

    const move = (ev) => {
      const others = [...list.children].filter((r) => r !== row);
      const before = others.find((r) => {
        const b = r.getBoundingClientRect();
        return ev.clientY < b.top + b.height / 2;
      });
      if (before) { if (row.nextElementSibling !== before) list.insertBefore(row, before); }
      else if (list.lastElementChild !== row) list.appendChild(row);
      // Keep the dragged row visible when the list scrolls.
      const lb = list.getBoundingClientRect();
      if (ev.clientY < lb.top + 12) list.scrollTop -= 8;
      else if (ev.clientY > lb.bottom - 12) list.scrollTop += 8;
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      row.classList.remove('dragging');
      list.classList.remove('sorting');
      const order = [...list.children].map((r) => state.rules[r.dataset.index]);
      if (order.some((rule, i) => rule !== state.rules[i])) {
        state.rules.splice(0, state.rules.length, ...order); // same array (huntera.priceRules)
        changed();
      }
      renderRules();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  function renderRules() {
    list.replaceChildren();
    if (!state.rules.length) {
      const empty = document.createElement('div');
      empty.className = 'tm-price-empty';
      empty.textContent = 'No rules yet.';
      list.appendChild(empty);
      return;
    }
    state.rules.forEach((rule, i) => {
      const row = document.createElement('div');
      row.className = 'tm-price-rule';
      row.dataset.index = String(i);
      row.style.setProperty('--tm-price-color', rule.color);

      const handle = document.createElement('span');
      handle.className = 'tm-price-handle';
      handle.textContent = '⠿';
      handle.title = 'Drag to reorder';
      handle.addEventListener('pointerdown', (e) => startSort(e, row));

      const color = document.createElement('input');
      color.type = 'color';
      color.value = rule.color;
      color.title = 'Border colour';
      color.addEventListener('input', () => {
        rule.color = color.value;
        row.style.setProperty('--tm-price-color', rule.color);
        changed();
      });

      const dash = document.createElement('span');
      dash.className = 'tm-price-dash';
      dash.textContent = '–';

      const count = document.createElement('span');
      count.className = 'tm-price-count';
      count.title = 'Matching slots';

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'tm-price-del';
      del.textContent = '×';
      del.title = 'Remove rule';
      del.addEventListener('click', () => {
        state.rules.splice(i, 1);
        renderRules();
        changed();
      });

      row.append(handle, color, amountInput(rule, 'min', '–', 'Empty: from 0, and also items with no price'), dash, amountInput(rule, 'max', '∞', 'Empty: no upper limit'), count, del);
      list.appendChild(row);
    });
    paint();
  }

  /* ---------- drop alert settings ---------- */

  let alertEls = null;

  function buildAlertSection() {
    const box = document.createElement('div');
    box.className = 'tm-alert';

    const h3 = document.createElement('h3');
    const enabled = document.createElement('input');
    enabled.type = 'checkbox';
    enabled.checked = state.alert.enabled;
    enabled.addEventListener('change', () => { state.alert.enabled = enabled.checked; changed(); });
    const label = document.createElement('label');
    label.append(enabled, ' Valuable drop alert');
    const test = document.createElement('button');
    test.type = 'button';
    test.className = 'tm-alert-test';
    test.textContent = 'Test';
    test.title = 'Show a sample alert';
    test.addEventListener('click', () => window.huntera.testDropAlert?.());
    h3.append(label, test);

    const grid = document.createElement('div');
    grid.className = 'tm-alert-grid';

    // Threshold: a custom amount, or linked to an existing rule's min.
    const source = document.createElement('select');
    source.title = 'Use a custom amount, or follow the min of one of the rules above';
    source.addEventListener('change', () => {
      state.alert.ruleId = source.value || null;
      changed();
    });
    source.addEventListener('keydown', (e) => e.stopPropagation());
    const threshold = amountInput(state.alert, 'threshold', '0', 'Alert when one item is worth at least this much (gp)');

    const duration = document.createElement('input');
    duration.type = 'text';
    duration.inputMode = 'numeric';
    duration.title = 'How long the alert stays on screen (ms)';
    duration.value = String(state.alert.durationMs);
    duration.addEventListener('input', () => {
      const v = Number(duration.value.replace(/[\s_]/g, ''));
      const ok = Number.isInteger(v) && v >= 500;
      duration.classList.toggle('invalid', !ok);
      if (ok) { state.alert.durationMs = v; changed(); }
    });
    duration.addEventListener('keydown', (e) => e.stopPropagation());
    duration.addEventListener('keyup', (e) => e.stopPropagation());

    const row = (text, ...els) => {
      const l = document.createElement('span');
      l.className = 'tm-alert-label';
      l.textContent = text;
      grid.append(l, ...els);
    };
    row('Min value', source, threshold);
    const ms = document.createElement('span');
    ms.className = 'tm-alert-unit';
    ms.textContent = 'ms';
    row('Show for', duration, ms);

    box.append(h3, grid);
    alertEls = { box, enabled, source, threshold };
    syncAlertSection();
    return box;
  }

  // Refresh the rule list in the dropdown and the linked threshold.
  function syncAlertSection() {
    if (!alertEls) return;
    const { box, enabled, source, threshold } = alertEls;
    const linked = alertRule();
    if (state.alert.ruleId && !linked) state.alert.ruleId = null; // rule was deleted

    const options = [['', 'Custom']].concat(state.rules.map((r, i) =>
      [r.id, `Rule ${i + 1}: ${r.min == null ? '–' : formatAmount(r.min)} – ${r.max == null ? '∞' : formatAmount(r.max)}`]));
    const sig = JSON.stringify(options);
    if (source.dataset.sig !== sig) {
      source.dataset.sig = sig;
      source.replaceChildren(...options.map(([value, text]) => new Option(text, value)));
    }
    source.value = linked?.id ?? '';
    box.style.setProperty('--tm-alert-color', linked?.color ?? '#3b4261');
    box.classList.toggle('off', !state.alert.enabled);
    enabled.checked = state.alert.enabled;

    threshold.disabled = !!linked;
    if (linked) threshold.value = formatAmount(linked.min ?? 0);
    else if (document.activeElement !== threshold) threshold.value = formatAmount(state.alert.threshold);
  }

  function bringToFront() {
    let top = 0;
    for (const w of document.querySelectorAll('section[class*="-window"]')) {
      if (w === win || w.hidden || !w.offsetParent) continue; // open windows only
      const z = parseInt(getComputedStyle(w).zIndex, 10);
      if (z > top) top = z;
    }
    if (parseInt(win.style.zIndex || '0', 10) <= top) win.style.zIndex = String(top + 1);
  }

  function placeDefault() {
    const inv = document.querySelector(INV_SEL);
    const r = inv?.getBoundingClientRect();
    const left = r && r.width ? Math.max(8, r.left - 310) : 80;
    const top = r && r.width ? r.top : 80;
    state.pos = { left, top };
  }

  function clampToScreen() {
    const r = win.getBoundingClientRect();
    if (!r.width) return;
    const left = Math.min(Math.max(0, state.pos.left), innerWidth - Math.min(r.width, 80));
    const top = Math.min(Math.max(0, state.pos.top), innerHeight - 30);
    state.pos = { left, top };
    win.style.left = `${left}px`;
    win.style.top = `${top}px`;
  }

  function enableDrag(header) {
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const { left, top } = state.pos;
      const move = (ev) => {
        state.pos = { left: left + ev.clientX - startX, top: top + ev.clientY - startY };
        win.style.left = `${state.pos.left}px`;
        win.style.top = `${state.pos.top}px`;
      };
      const up = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        clampToScreen();
        persist();
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
    });
  }

  function buildWindow() {
    win = document.createElement('section');
    win.className = WIN_CLASS;
    win.hidden = true;
    win.addEventListener('pointerdown', bringToFront, true);

    const header = document.createElement('header');
    const title = document.createElement('span');
    title.textContent = 'Price highlights';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Close price highlights');
    close.addEventListener('click', () => setOpen(false));
    header.append(title, close);
    enableDrag(header);

    const h3 = document.createElement('h3');
    h3.textContent = 'Item value (gp) → border colour · first match wins';
    h3.title = 'Rules are checked top to bottom; the first one that matches colours the slot.';

    list = document.createElement('div');
    list.className = 'tm-price-rules';

    const footer = document.createElement('footer');
    const note = document.createElement('span');
    note.className = 'tm-price-note';
    note.textContent = 'Value: Own value, else the analyzer mode (Npc / Auction). 1k, 2.5k, 1kk ok.';
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'tm-price-add';
    add.textContent = '+ Add rule';
    add.addEventListener('click', () => {
      const last = state.rules.at(-1);
      const min = last?.max != null ? last.max + 1 : null;
      state.rules.push({ id: newRuleId(), min, max: null, color: '#e0af68' });
      renderRules();
      changed();
      list.lastElementChild?.querySelector('input[type="text"]')?.focus();
    });
    footer.append(note, add);

    win.append(header, h3, list, footer, buildAlertSection());
    document.body.appendChild(win);
    renderRules();
  }

  function setOpen(open) {
    state.open = open;
    persist();
    if (!win) buildWindow();
    win.hidden = !open;
    if (open) {
      if (!state.pos) placeDefault();
      clampToScreen();
      bringToFront();
    }
    syncOpenButtons();
  }

  function syncOpenButtons() {
    for (const btn of document.querySelectorAll(`.${OPEN_BTN_CLASS}`)) {
      const pressed = String(state.open);
      if (btn.getAttribute('aria-pressed') !== pressed) btn.setAttribute('aria-pressed', pressed);
    }
  }

  function addOpenButton() {
    const header = document.querySelector(`${INV_SEL} > header`);
    if (!header || header.querySelector(`.${OPEN_BTN_CLASS}`)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = OPEN_BTN_CLASS;
    btn.textContent = '◈';
    btn.title = 'Price highlights';
    btn.setAttribute('aria-label', 'Price highlights');
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) btn.addEventListener(ev, (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!state.open);
    });
    header.insertBefore(btn, header.querySelector('#inventory-close'));
    syncOpenButtons();
  }

  /* ---------- wiring ---------- */

  addOpenButton();
  if (state.open) setOpen(true);
  onPricesChanged(() => { paint(); syncAlertSection(); });
  onMutation(() => { addOpenButton(); paint(); }, { raf: true });
  // Values can change without DOM changes (e.g. setting an Own value).
  setInterval(paint, 1000);
  game.onReady(() => paint());

  // Console: huntera.priceRules
  window.huntera.priceRules = state.rules;
}
