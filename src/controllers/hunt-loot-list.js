// "Possible loot" list (Hunt details window / Adventures hunt detail):
//  - the whole row toggles auto-loot ("Take"); the checkbox itself is hidden
//  - the rarity tier goes under the item name instead of next to it
//  - the Dispatch <select> becomes a segmented control: Sell | Depot | Guild.
//    Clicking the active option again sets it back to "Don't dispatch".
//
// The game's own controls stay in the DOM (hidden) and remain the source of
// truth: we drive them and fire `change`, so the game's handlers send the
// same messages as before. The list is rebuilt on every render, and values
// are also updated in place, so the segmented control re-syncs from the select.
import { css, onMutation } from '../core/dom.js';

const LIST_SEL = '.hunt-loot';
const ROW_SEL = '.hunt-loot-entry';
const SEG_CLASS = 'tm-dispatch-seg';
const OPTIONS = ['sell', 'depot', 'guild'];

function syncSegment(select) {
  const seg = select.parentElement?.querySelector(`.${SEG_CLASS}`);
  if (!seg) return;
  for (const btn of seg.children) {
    const opt = [...select.options].find((o) => o.value === btn.dataset.value);
    const active = select.value === btn.dataset.value;
    const disabled = !opt || opt.disabled;
    if (btn.classList.contains('active') !== active) btn.classList.toggle('active', active);
    if (btn.disabled !== disabled) btn.disabled = disabled;
    if (btn.getAttribute('aria-pressed') !== String(active)) btn.setAttribute('aria-pressed', String(active));
    const title = opt?.title || '';
    if (btn.title !== title) btn.title = title;
  }
}

function buildSegment(select) {
  const seg = document.createElement('span');
  seg.className = SEG_CLASS;
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', select.getAttribute('aria-label') || 'Dispatch');
  for (const value of OPTIONS) {
    const opt = [...select.options].find((o) => o.value === value);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = value;
    btn.textContent = opt?.textContent || value;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (btn.disabled) return;
      select.value = select.value === value ? '' : value; // same option again -> Don't dispatch
      select.parentElement?.classList.toggle('marked', select.value !== '');
      select.dispatchEvent(new Event('change', { bubbles: true }));
      syncSegment(select);
    });
    seg.appendChild(btn);
  }
  select.after(seg);
  syncSegment(select);
}

function enhanceRow(row) {
  if (row.dataset.tmEnhanced) return;
  row.dataset.tmEnhanced = '1';

  const select = row.querySelector('select.hunt-loot-dispatch');
  if (select) buildSegment(select);

  // Clicks on the row's padding (outside the <label>, which already toggles natively).
  row.addEventListener('click', (e) => {
    if (e.target.closest('.hunt-loot-sell-cell, label.hunt-loot-take')) return;
    row.querySelector('.hunt-loot-auto')?.click();
  });
}

function scan() {
  for (const list of document.querySelectorAll(LIST_SEL)) {
    for (const row of list.querySelectorAll(ROW_SEL)) enhanceRow(row);
    for (const select of list.querySelectorAll('select.hunt-loot-dispatch')) syncSegment(select);
  }
}

export function huntLootList() {
  css(`
    /* Row: whole tile toggles "Take"; checkbox hidden; dimmed when not taken. */
    ${ROW_SEL}:not(.always) { cursor: pointer; user-select: none; transition: background .12s, opacity .12s, box-shadow .12s; }
    ${ROW_SEL}:not(.always):hover { background: #262b40; }
    ${ROW_SEL}:not(.always):not(.ignored) { box-shadow: inset 3px 0 0 #7aa2f7; }
    ${ROW_SEL}.ignored { opacity: .5; }
    ${ROW_SEL}.ignored:hover { opacity: .75; }
    ${ROW_SEL} .hunt-loot-take-cell { display: none !important; }
    ${LIST_SEL} .hunt-loot-head { display: none !important; }
    ${ROW_SEL} label.hunt-loot-take { cursor: pointer; }

    /* Name, extra lines and rarity stacked next to the icon. */
    ${ROW_SEL} .hunt-loot-take {
      display: grid !important;
      grid-template-columns: 32px minmax(0, 1fr);
      column-gap: 8px;
      row-gap: 1px;
      align-items: center;
      flex: 1 1 auto;
      min-width: 0;
    }
    ${ROW_SEL} .hunt-loot-take > canvas { grid-row: 1 / span 2; }
    ${ROW_SEL} .hunt-loot-copy { grid-column: 2; min-width: 0; align-self: end; }
    ${ROW_SEL} .hunt-loot-rarity { grid-column: 2; align-self: start; margin: 0 !important; line-height: 1.2; }

    /* Dispatch: native select hidden, segmented control instead. */
    ${ROW_SEL} select.hunt-loot-dispatch { display: none !important; }
    ${ROW_SEL} .hunt-loot-sell-cell { flex: none; }
    .${SEG_CLASS} {
      display: inline-flex;
      border: 1px solid #3b4261;
      border-radius: 4px;
      overflow: hidden;
      background: #16161e;
    }
    .${SEG_CLASS} button {
      appearance: none;
      border: 0;
      border-left: 1px solid #3b4261;
      margin: 0;
      padding: 3px 7px;
      min-width: 0;
      background: transparent;
      color: #9aa5ce;
      font-family: inherit;
      font-size: 10px;
      font-weight: 600;
      line-height: 1.2;
      cursor: pointer;
      transition: background .12s, color .12s;
    }
    .${SEG_CLASS} button:first-child { border-left: 0; }
    .${SEG_CLASS} button:hover:not(:disabled):not(.active) { background: #262b40; color: #c0caf5; }
    .${SEG_CLASS} button:disabled { opacity: .35; cursor: not-allowed; }
    /* Same blue as the "taken" row accent. */
    .${SEG_CLASS} button.active { background: #7aa2f7; color: #16161e; }
  `);

  scan();
  // Rows are rebuilt on render; values can also change in place (no DOM mutation),
  // so re-sync on mutations and on a slow timer.
  onMutation(scan, { raf: true });
  setInterval(() => { if (document.querySelector(LIST_SEL)) scan(); }, 500);
}
