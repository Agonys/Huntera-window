// DOM helpers: one shared stylesheet, one shared MutationObserver, toasts.
import { warn } from './log.js';

/* ---------------- stylesheet ---------------- */

let styleEl = null;

/** Append CSS to the script's single <style> element. */
export function css(text) {
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'huntera-tm-style';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent += `\n${text}`;
}

/* ---------------- shared MutationObserver ----------------
 * The game (Angular + hand-built DOM) re-renders constantly, so most
 * controllers react to DOM changes. One observer on <body> fans records out
 * to subscribers instead of each controller observing the whole tree.
 *
 * Subscribers must not write attributes/text they'd react to again without
 * an "already in that state" guard, or they'd loop (setAttribute queues a
 * mutation record even when the value is unchanged).
 */

const OBSERVE = {
  childList: true,
  subtree: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['hidden', 'class', 'title', 'aria-selected', 'aria-pressed'],
};
const syncSubs = new Set();
const rafSubs = new Set();
let observer = null;
let rafQueued = false;

function flushRaf() {
  rafQueued = false;
  for (const fn of rafSubs) {
    try { fn(); } catch (err) { warn('mutation subscriber failed', err); }
  }
}

function ensureObserver() {
  if (observer) return;
  observer = new MutationObserver((records) => {
    for (const fn of syncSubs) {
      try { fn(records); } catch (err) { warn('mutation subscriber failed', err); }
    }
    if (rafSubs.size && !rafQueued) {
      rafQueued = true;
      requestAnimationFrame(flushRaf);
    }
  });
  observer.observe(document.body, OBSERVE);
}

/**
 * Call `fn` on DOM changes.
 *  - default: synchronously with the mutation records (runs before the next paint)
 *  - { raf: true }: at most once per animation frame, without records
 * Returns an unsubscribe function.
 */
export function onMutation(fn, { raf = false } = {}) {
  const subs = raf ? rafSubs : syncSubs;
  subs.add(fn);
  ensureObserver();
  return () => subs.delete(fn);
}

/* ---------------- misc ---------------- */

/** Small floating note near (x, y) that fades out. */
export function toast(x, y, text, ok = true) {
  const el = document.createElement('div');
  el.textContent = text;
  Object.assign(el.style, {
    position: 'fixed', left: `${x + 12}px`, top: `${y - 10}px`, zIndex: 999999,
    padding: '2px 6px', borderRadius: '4px', font: '600 12px sans-serif',
    background: 'rgba(15,20,35,.92)', color: ok ? '#7ee07e' : '#e0a07e',
    pointerEvents: 'none', transition: 'opacity .4s, transform .4s',
  });
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.transform = 'translateY(-12px)'; });
  setTimeout(() => { el.style.opacity = '0'; }, 700);
  setTimeout(() => el.remove(), 1200);
}

/** Flag that stays `active` for `ms` after `mark()` (e.g. "user just clicked X"). */
export function recentFlag(ms) {
  let at = 0;
  return {
    mark: () => { at = Date.now(); },
    clear: () => { at = 0; },
    get active() { return at !== 0 && Date.now() - at < ms; },
  };
}
