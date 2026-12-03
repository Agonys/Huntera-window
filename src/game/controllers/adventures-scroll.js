// Adventures window: the game scrolls its lists back to the top on every open.
// Remember scrollTop per view (tab + sub-tab + list) and restore it when the
// window opens or that view is switched back to.
import { onMutation } from '../core/dom.js';
import * as storage from '../core/storage.js';

const WIN_SEL = 'section.adventure-window';
const STORE_KEY = 'tm-huntera-adventure-scroll-v2';

// Only tab buttons inside <nav> (Hunts / Favorites, Catalog / Preparation ...)
// identify a view. Other pressed buttons (stance, loot Sell/Depot switches,
// sort toggles) are per-item controls; counting them made a new key per click.
function viewKey(win) {
  const views = [...win.classList].filter((c) => c.endsWith('-view'));
  const active = [...win.querySelectorAll('nav button.active, nav button[aria-selected="true"], nav button[aria-pressed="true"]')]
    .map((e) => e.dataset.tab || e.textContent.trim());
  return [...new Set([...views, ...active])].join('|');
}

const containerKey = (el) => (typeof el.className === 'string' && el.className.trim().split(/\s+/)[0]) || el.tagName;

export function adventuresScroll() {
  const positions = storage.get(STORE_KEY, {});
  const persist = storage.debounced(STORE_KEY, () => positions, 300);

  let suppressUntil = 0; // ignore the game's own scroll resets right after open / view change
  document.addEventListener('scroll', (e) => {
    const el = e.target;
    if (!(el instanceof Element) || Date.now() < suppressUntil) return;
    const win = el.closest(WIN_SEL);
    if (!win || win.hidden) return;
    positions[`${viewKey(win)}#${containerKey(el)}`] = el.scrollTop;
    persist();
  }, true);

  function restore(win) {
    const prefix = `${viewKey(win)}#`;
    suppressUntil = Date.now() + 700;
    const apply = () => {
      for (const [k, top] of Object.entries(positions)) {
        if (!k.startsWith(prefix) || !top) continue;
        const name = k.slice(prefix.length);
        const el = [...win.querySelectorAll(`.${CSS.escape(name)}`)].find((x) => x.scrollHeight > x.clientHeight);
        if (el && Math.abs(el.scrollTop - top) > 1) el.scrollTop = top;
      }
    };
    // The game resets scroll and (re)renders asynchronously: re-apply a few times while suppressed.
    requestAnimationFrame(apply);
    for (const ms of [50, 150, 300, 550]) setTimeout(apply, ms);
  }

  let wasVisible = false;
  let lastKey = '';
  onMutation(() => {
    const win = document.querySelector(WIN_SEL);
    if (!win || win.hidden) { wasVisible = false; return; }
    const key = viewKey(win);
    if (!wasVisible || key !== lastKey) restore(win);
    wasVisible = true;
    lastKey = key;
  }, { raf: true });
}
