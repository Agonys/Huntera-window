// "Last hunt" report: show "Loot collected" and "Supplies used" as grids of compact tiles:
//   [ icon ]
//   item name (up to 2 lines)
//   3,273 × 1gp | 3.27k      (total wraps to its own line when it doesn't fit)
// Exact counts/values come from GameState.huntReport() (same order as the rows);
// without it, the unit price is derived from the displayed text.
// The game re-renders the report with innerHTML, so tiles are rebuilt each render.
import { css, onMutation } from '../core/dom.js';
import { game } from '../core/game.js';
import { REPORT_SEL as WIN_SEL, reportSections, sectionKind } from '../core/hunt-report.js';

const TILES_CLASS = 'tm-loot-tiles';
const DATA_KEY = { loot: 'loot', supplies: 'supplies' }; // section kind -> huntReport().report field

const fmt = (n) => Math.round(n).toLocaleString();

// "3.27k" / "1.2M" / "315gp" -> gp
function parseGold(text) {
  const m = /([\d.,]+)\s*([kKmM]?)/.exec(text || '');
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n)) return null;
  return n * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] ?? 1);
}

function tileify(body, kind) {
  const report = game.state?.huntReport?.()?.report;
  const data = [...(report?.[DATA_KEY[kind]] ?? [])];
  const takeData = (name) => {
    const i = data.findIndex((d) => d.name?.toLowerCase() === name.toLowerCase());
    return i < 0 ? null : data.splice(i, 1)[0];
  };

  for (const row of body.querySelectorAll('.hunt-report-item')) {
    const name = row.querySelector('.hunt-report-item-name')?.textContent.trim() || '';
    const countEl = row.querySelector('.hunt-report-item-count');
    const valueEl = row.querySelector('.hunt-report-item-value');
    const d = takeData(name);
    const count = d?.count ?? parseGold(countEl?.textContent) ?? 0;
    const total = d?.value ?? parseGold(valueEl?.textContent) ?? 0;
    const unit = count > 0 ? total / count : 0;

    const meta = document.createElement('span');
    meta.className = 'tm-tile-meta';
    const qty = document.createElement('span');
    qty.className = 'tm-tile-qty';
    qty.textContent = `${fmt(count)} × ${fmt(unit)}gp`;
    meta.append(qty);
    if (valueEl) {
      const sep = document.createElement('span');
      sep.className = 'tm-tile-sep';
      sep.textContent = '|';
      valueEl.classList.add('tm-tile-total');
      meta.append(sep, valueEl);
    }
    row.append(meta);
    if (countEl) countEl.hidden = true;
  }

  // Re-decide whenever the tiles change size (window resize, column mode, fonts).
  new ResizeObserver(() => layoutMeta(body)).observe(body);
}

// "qty | total" on one line when it fits, otherwise total on its own line.
// Decided from widths that don't depend on the current state, so it can't flip-flop.
const SEP_SPACE = 14; // separator glyph + the two column gaps around it
function layoutMeta(body) {
  for (const meta of body.querySelectorAll('.tm-tile-meta')) {
    const qty = meta.querySelector('.tm-tile-qty');
    const total = meta.querySelector('.tm-tile-total');
    if (!qty || !total) continue;
    const fits = qty.offsetWidth + total.offsetWidth + SEP_SPACE <= meta.clientWidth;
    if (meta.classList.contains('wrapped') === fits) meta.classList.toggle('wrapped', !fits);
  }
}

function scan() {
  for (const win of document.querySelectorAll(WIN_SEL)) {
    const sections = reportSections(win);
    for (const section of sections) {
      const kind = sectionKind(section, sections);
      if (!(kind in DATA_KEY)) continue;
      const body = section.querySelector('.hunt-report-section-body');
      if (!body || body.classList.contains(TILES_CLASS) || !body.querySelector('.hunt-report-item')) continue;
      body.classList.add(TILES_CLASS);
      tileify(body, kind);
    }
  }
}

export function huntReportItemTiles() {
  css(`
    ${WIN_SEL} .${TILES_CLASS} {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
      gap: 6px;
    }
    ${WIN_SEL} .${TILES_CLASS} .hunt-report-item {
      display: flex !important;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      gap: 3px;
      min-width: 0;
      padding: 6px 4px 5px;
      border: 1px solid #2b3150;
      border-radius: 4px;
      background: #1a1e2e;
      text-align: center;
    }
    ${WIN_SEL} .${TILES_CLASS} .hunt-report-item > canvas {
      width: 32px; height: 32px; flex: none; margin: 0 !important;
    }
    ${WIN_SEL} .${TILES_CLASS} .hunt-report-item-name {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      white-space: normal !important;
      width: 100%;
      font-size: 11px;
      line-height: 1.25;
      text-transform: capitalize;
      margin: 0 !important;
      flex: none !important;
    }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      column-gap: 5px;
      align-self: stretch;
      margin-top: auto;
      font-size: 10px;
      line-height: 1.3;
      color: #9aa5ce;
    }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-qty { white-space: nowrap; }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-sep { color: #3b4261; }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-total {
      white-space: nowrap;
      margin: 0 !important;
      padding: 0 !important;
      min-width: 0 !important;
      width: auto !important;
      flex: none !important;
      text-align: center !important;
      font-weight: 600;
    }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-meta.wrapped .tm-tile-sep { display: none; }
    ${WIN_SEL} .${TILES_CLASS} .tm-tile-meta.wrapped .tm-tile-total { flex-basis: 100% !important; }
  `);

  scan();
  // Synchronous: rebuild right after the game's innerHTML render, before it paints.
  onMutation((records) => {
    if (records.some((r) => r.type === 'childList' && (r.target.closest?.(WIN_SEL) || r.target.matches?.(WIN_SEL)))) scan();
  });
}
