// An extra "Tweaks" tab in the game's Options window (section.options-settings).
// Controllers register sections of on/off switches:
//   registerOptions({ title, intro, settings: [{ label, description, get(), set(on) }] })
//
// The game's tabs and panels are Angular-rendered; we add our own tab button and
// panel next to them, built with the same classes and the same _ngcontent
// attribute so the game's scoped CSS applies. While our tab is open, the
// game's selected tab is shown unselected and its panel hidden; clicking one
// of the game's tabs puts its aria-selected back, so Angular's view stays in
// sync with its own state.
import { css, onMutation } from './dom.js';

const sections = [];
let started = false;

const TAB_ID = 'options-tab-tm-tweaks';
const PANEL_ID = 'options-panel-tm-tweaks';
const ACTIVE = 'tm-options-active';

export function registerOptions(section) {
  sections.push(section);
  if (!started) start();
}

function start() {
  started = true;
  css(`
    .options-settings.${ACTIVE} .options-entries:not(#${PANEL_ID}) { display: none !important; }
    .options-settings:not(.${ACTIVE}) #${PANEL_ID} { display: none !important; }
  `);

  let restoreTab = null; // the game tab that was selected when ours opened

  function el(tag, scope, cls, text) {
    const e = document.createElement(tag);
    if (scope) e.setAttribute(scope, '');
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function syncSwitch(btn, on) {
    const v = String(!!on);
    if (btn.getAttribute('aria-checked') !== v) btn.setAttribute('aria-checked', v);
    const state = btn.querySelector('.options-switch-state');
    const t = on ? 'On' : 'Off';
    if (state && state.textContent !== t) state.textContent = t;
  }

  function buildPanel(scope) {
    const panel = el('div', scope, 'options-entries');
    panel.id = PANEL_ID;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', TAB_ID);
    panel.tabIndex = 0;
    sections.forEach((sec, si) => {
      const intro = el('div', scope, 'options-section-intro');
      intro.append(el('h2', scope, null, sec.title));
      if (sec.intro) intro.append(el('p', scope, null, sec.intro));
      panel.append(intro);
      sec.settings.forEach((s, i) => {
        const id = `options-tm-${si}-${i}`;
        const row = el('div', scope, 'options-setting');
        const copy = el('div', scope, 'options-setting-copy');
        const strong = el('strong', scope, null, s.label);
        strong.id = `${id}-label`;
        copy.append(strong);
        if (s.description) {
          const small = el('small', scope, null, s.description);
          small.id = `${id}-description`;
          copy.append(small);
        }
        const btn = el('button', scope, 'options-switch');
        btn.type = 'button';
        btn.setAttribute('role', 'switch');
        btn.setAttribute('aria-labelledby', strong.id);
        if (s.description) btn.setAttribute('aria-describedby', `${id}-description`);
        const track = el('span', scope, 'options-switch-track');
        track.setAttribute('aria-hidden', 'true');
        track.append(el('span', scope));
        btn.append(el('span', scope, 'options-switch-state'), track);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          s.set(!s.get());
          syncSwitch(btn, s.get());
        });
        btn.__tmSetting = s;
        syncSwitch(btn, s.get());
        row.append(copy, btn);
        panel.append(row);
      });
    });
    return panel;
  }

  function open(win) {
    if (win.classList.contains(ACTIVE)) return;
    const tabs = win.querySelector('.options-tabs');
    restoreTab = tabs.querySelector('button[aria-selected="true"]:not(#' + TAB_ID + ')');
    restoreTab?.setAttribute('aria-selected', 'false');
    win.querySelector('#' + TAB_ID).setAttribute('aria-selected', 'true');
    win.classList.add(ACTIVE);
  }

  function close(win) {
    if (!win.classList.contains(ACTIVE)) return;
    win.classList.remove(ACTIVE);
    win.querySelector('#' + TAB_ID)?.setAttribute('aria-selected', 'false');
    restoreTab?.setAttribute('aria-selected', 'true');
    restoreTab = null;
  }

  function ensure() {
    const win = document.querySelector('section.options-settings');
    if (!win) return;
    const tabs = win.querySelector('.options-tabs');
    const gamePanel = win.querySelector('.options-entries:not(#' + PANEL_ID + ')');
    if (!tabs || !gamePanel) return;
    const scope = [...tabs.attributes].find((a) => a.name.startsWith('_ngcontent'))?.name;

    let tab = win.querySelector('#' + TAB_ID);
    if (!tab) {
      tab = el('button', scope, null, 'Tweaks');
      tab.type = 'button';
      tab.id = TAB_ID;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', PANEL_ID);
      tab.setAttribute('aria-selected', 'false');
      tab.title = 'Huntera tweaks (userscript)';
      tab.addEventListener('click', () => open(win));
      // Any game tab: leave ours first (capture: before Angular re-renders).
      tabs.addEventListener('click', (e) => {
        const b = e.target.closest('button[role="tab"]');
        if (b && b !== tab) close(win);
      }, true);
      tabs.append(tab);
    } else if (tab.nextElementSibling) {
      tabs.append(tab); // keep it last when Angular inserts tabs
    }

    let panel = win.querySelector('#' + PANEL_ID);
    if (!panel) panel = buildPanel(scope);
    if (panel.previousElementSibling !== gamePanel) gamePanel.after(panel);
    for (const btn of panel.querySelectorAll('.options-switch')) syncSwitch(btn, btn.__tmSetting.get());
  }

  onMutation(ensure, { raf: true });
}
