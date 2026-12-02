// Collapse-to-header button for game windows (Chat, Hunt Analyzer, Session loot, Twitch).
// State persists per window; double-clicking the title also toggles.
import { css, onMutation } from '../core/dom.js';
import * as storage from '../core/storage.js';

const TARGETS = [
  { key: 'chat', selector: 'section.chat-panel' },
  { key: 'analyzer', selector: 'section.hunt-analyzer-window' },
  { key: 'loot', selector: 'section.loot-window' },
  { key: 'twitch', selector: 'section.twitch-window' },
];
const STORE_KEY = 'tm-huntera-minimized';
const BTN_CLASS = 'tm-collapse-btn';
const MIN_CLASS = 'tm-collapsed';

export function collapsibleWindows() {
  const state = storage.get(STORE_KEY, {});

  css(`
    section.${MIN_CLASS} > :not(header) { display: none !important; }
    section.${MIN_CLASS} { height: auto !important; min-height: 0 !important; resize: none !important; }
    .${BTN_CLASS} { cursor: pointer; font-weight: bold; min-width: 18px; }
  `);

  function apply(section, collapsed) {
    section.classList.toggle(MIN_CLASS, collapsed);
    const btn = section.querySelector(`:scope > header .${BTN_CLASS}`);
    if (btn) {
      btn.textContent = collapsed ? '▢' : '▁';
      btn.title = btn.ariaLabel = collapsed ? 'Restore' : 'Collapse';
    }
  }

  function enhance(section, key) {
    const header = section.querySelector(':scope > header');
    if (!header || header.querySelector(`.${BTN_CLASS}`)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = BTN_CLASS;
    // Keep the header's drag handler from grabbing clicks on our button.
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) {
      btn.addEventListener(ev, (e) => e.stopPropagation());
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state[key] = !section.classList.contains(MIN_CLASS);
      storage.set(STORE_KEY, state);
      apply(section, state[key]);
    });
    header.addEventListener('dblclick', (e) => {
      if (!e.target.closest('button')) btn.click();
    });

    const actions = header.querySelector('.window-actions');
    if (actions) actions.insertBefore(btn, actions.firstChild);
    else header.appendChild(btn);

    apply(section, !!state[key]);
  }

  function scan() {
    for (const { key, selector } of TARGETS) {
      document.querySelectorAll(selector).forEach((s) => enhance(s, key));
    }
  }

  scan();
  // Windows are created / re-created dynamically.
  onMutation(scan, { raf: true });
}
