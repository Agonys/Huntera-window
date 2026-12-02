// "Last hunt" report: optional three-column layout, toggled from the header.
//   column 1: summary (portrait, stats) + monsters killed (+ anything unrecognised)
//   column 2: every "Damage …" section, then supplies used
//   column 3: loot collected
// The game re-renders the body with innerHTML on each update, so the columns
// are rebuilt after every render. Disabling unwraps them back in the game's
// order (summary, kills, damage…, loot, supplies).
import { css, onMutation } from '../core/dom.js';
import * as storage from '../core/storage.js';
import { sectionKind } from '../core/hunt-report.js';

const WIN_SEL = 'section.hunt-report-window';
const STORE_KEY = 'tm-huntera-report-columns';
const WIDE_CLASS = 'tm-report-wide';
const COLS_CLASS = 'tm-report-cols';
const BTN_CLASS = 'tm-report-mode';

// column 1: summary + kills (+ unknown), column 2: damage + supplies, column 3: loot
const COLUMN_OF_KIND = { damage: 1, supplies: 1, loot: 2 };

function wrap(body) {
  if (body.querySelector(`:scope > .${COLS_CLASS}`)) return;
  const cols = [0, 1, 2].map(() => {
    const col = document.createElement('div');
    col.className = COLS_CLASS;
    return col;
  });
  const sections = [...body.querySelectorAll(':scope > .hunt-report-section')];
  [...body.children].forEach((child, i) => {
    child.dataset.tmOrder = String(i); // to restore the game's order on unwrap
    cols[COLUMN_OF_KIND[sectionKind(child, sections)] ?? 0].appendChild(child);
  });
  body.append(...cols);
}

function unwrap(body) {
  const cols = body.querySelectorAll(`:scope > .${COLS_CLASS}`);
  if (!cols.length) return;
  const children = [...cols].flatMap((col) => [...col.children]);
  children.sort((a, b) => Number(a.dataset.tmOrder) - Number(b.dataset.tmOrder));
  body.append(...children);
  for (const col of cols) col.remove();
}

export function huntReportColumns() {
  let wide = !!storage.get(STORE_KEY, false);

  css(`
    ${WIN_SEL}.${WIDE_CLASS} {
      width: min(1320px, calc(100vw - 16px)) !important;
      max-width: none !important;
    }
    ${WIN_SEL}.${WIDE_CLASS} .hunt-report-body {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
    }
    ${WIN_SEL} .${COLS_CLASS} {
      display: flex;
      flex-direction: column;
      gap: inherit;
      min-width: 0;
    }
    ${WIN_SEL} .${BTN_CLASS} {
      margin-left: auto;
      margin-right: 4px;
      cursor: pointer;
      font-weight: bold;
      min-width: 20px;
    }
    ${WIN_SEL} .${BTN_CLASS}[aria-pressed="true"] { color: #7aa2f7; }
  `);

  function apply(win) {
    const body = win.querySelector('.hunt-report-body');
    if (win.classList.contains(WIDE_CLASS) !== wide) win.classList.toggle(WIDE_CLASS, wide);
    const btn = win.querySelector(`.${BTN_CLASS}`);
    if (btn) {
      const pressed = String(wide);
      if (btn.getAttribute('aria-pressed') !== pressed) btn.setAttribute('aria-pressed', pressed);
      const title = wide ? 'Single-column layout' : 'Three-column layout';
      if (btn.title !== title) { btn.title = title; btn.setAttribute('aria-label', title); }
    }
    if (!body) return;
    if (wide) wrap(body);
    else unwrap(body);
  }

  // Keep the wider window inside the viewport after switching.
  function keepOnScreen(win) {
    requestAnimationFrame(() => {
      const r = win.getBoundingClientRect();
      if (r.right > innerWidth - 8) win.style.left = `${Math.max(8, innerWidth - r.width - 8)}px`;
    });
  }

  function addButton(win) {
    const header = win.querySelector(':scope > header');
    if (!header || header.querySelector(`.${BTN_CLASS}`)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = BTN_CLASS;
    btn.textContent = '▥';
    // Don't let the header's drag handler grab clicks on the button.
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) btn.addEventListener(ev, (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wide = !wide;
      storage.set(STORE_KEY, wide);
      apply(win);
      if (wide) keepOnScreen(win);
    });
    header.insertBefore(btn, header.querySelector('.hunt-report-close'));
  }

  function scan() {
    for (const win of document.querySelectorAll(WIN_SEL)) {
      addButton(win);
      apply(win);
    }
  }

  scan();
  // Synchronous: re-sort right after the game's innerHTML render, before it paints.
  onMutation((records) => {
    if (records.some((r) => r.target.closest?.(WIN_SEL) || r.target.matches?.(WIN_SEL) ||
        [...(r.addedNodes || [])].some((n) => n.nodeType === 1 && (n.matches(WIN_SEL) || n.querySelector?.(WIN_SEL))))) {
      scan();
    }
  });
}
