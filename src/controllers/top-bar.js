// Top bar tweaks:
//  - "Store" button becomes "NPC Shop": no glow, and it opens the trade window on the Npc tab
//  - an "Auction" button next to it (a clone of NPC Shop) opens the same window on the Auction tab
//  - hide the Huntera logo and the Huntera Coins (premium) counter / "+" buy button
//  - hide the Discord, Twitch and Float buttons in the right-hand nav
//    (each one can be shown again from Options → Tweaks)
import { css, onMutation } from '../core/dom.js';
import { registerOptions } from '../core/options.js';
import * as storage from '../core/storage.js';

const SHOW_KEY = 'tm-huntera-top-bar';
// Things this script hides; `show[key] = true` brings one back.
const HIDEABLE = [
  { key: 'logo', sel: 'app-game-shell > header > .header-brand', label: 'Huntera logo', description: 'The logo at the left end of the top bar.' },
  { key: 'coins', sel: '.header-purse > .header-coin-group', label: 'Huntera Coins', description: 'The premium coin counter and its "+" buy button.' },
  { key: 'discord', sel: '#nav-ticket', label: 'Discord button', description: '"Talk to us on Discord" in the right-hand nav.' },
  { key: 'twitch', sel: '#nav-twitch', label: 'Twitch button', description: 'Opens the Twitch player.' },
  { key: 'pip', sel: '#nav-pip', label: 'Float button', description: 'Float game window (picture-in-picture).' },
];

const OPENERS = '#nav-store, .mobile-store-door';
const LABEL = 'NPC Shop';
const AUCTION_ID = 'tm-nav-auction';
const AUCTION_LABEL = 'Auction';

let openTab = null; // { tab, until }: trade-window tab to switch to once the window shows

/** Clone the NPC Shop button (keeps Angular's _ngcontent attributes, so the game's styles apply). */
function ensureAuctionButton(nav) {
  if (nav.nextElementSibling?.id === AUCTION_ID) return;
  document.getElementById(AUCTION_ID)?.remove();
  const btn = nav.cloneNode(true);
  btn.id = AUCTION_ID;
  btn.classList.remove('nav-glow');
  btn.querySelector('.nav-chase')?.remove();
  btn.title = AUCTION_LABEL;
  btn.setAttribute('aria-label', AUCTION_LABEL);
  const label = btn.querySelector('.nav-label');
  if (label) label.textContent = AUCTION_LABEL;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const win = document.querySelector('section.trade-window');
    if (win && !win.hidden) { // already open: just switch tabs
      win.querySelector('.trade-tab[data-tab="auction"]:not(.active)')?.click();
      return;
    }
    document.getElementById('nav-store')?.click(); // the capture listener sets the npc tab...
    openTab = { tab: 'auction', until: Date.now() + 1500 }; // ...override it
  });
  nav.after(btn);
}

// Every write is guarded: these attributes are observed, so unguarded writes would loop.
function restyle() {
  const nav = document.getElementById('nav-store');
  if (nav) {
    if (nav.classList.contains('nav-glow')) nav.classList.remove('nav-glow');
    nav.querySelector('.nav-chase')?.remove();
    const label = nav.querySelector('.nav-label');
    if (label && label.textContent !== LABEL) label.textContent = LABEL;
    if (nav.title !== LABEL) nav.title = LABEL;
    if (nav.getAttribute('aria-label') !== LABEL) nav.setAttribute('aria-label', LABEL);
    ensureAuctionButton(nav);
  }
  const door = document.querySelector('.mobile-store-door span');
  if (door && door.textContent !== LABEL) door.textContent = LABEL;
}

export function topBar() {
  css(`
    #nav-store { animation: none !important; box-shadow: none !important; }
    #nav-store .nav-chase { display: none !important; }
    #tm-nav-auction { animation: none !important; box-shadow: none !important; }
    #tm-nav-auction .nav-glyph-art { filter: hue-rotate(160deg) saturate(1.2); }
    ${HIDEABLE.map((h) => `html:not(.tm-show-${h.key}) ${h.sel} { display: none !important; }`).join('\n')}
  `);

  const show = storage.get(SHOW_KEY, {});
  const applyShow = () => {
    for (const h of HIDEABLE) document.documentElement.classList.toggle(`tm-show-${h.key}`, !!show[h.key]);
  };
  applyShow();
  registerOptions({
    title: 'Top bar',
    intro: 'Buttons the script hides. Switch one on to show it again.',
    settings: HIDEABLE.map((h) => ({
      label: h.label,
      description: h.description,
      get: () => !!show[h.key],
      set: (on) => { show[h.key] = on; storage.set(SHOW_KEY, show); applyShow(); },
    })),
  });

  // The trade window opens asynchronously: remember the click and switch tabs once it shows.
  document.addEventListener('click', (e) => {
    if (e.target.closest?.(OPENERS)) openTab = { tab: 'npc', until: Date.now() + 1500 };
  }, true);

  function switchTab() {
    if (!openTab) return;
    if (Date.now() > openTab.until) { openTab = null; return; }
    const win = document.querySelector('section.trade-window');
    if (!win || win.hidden) return;
    const tab = win.querySelector(`.trade-tab[data-tab="${openTab.tab}"]`);
    openTab = null;
    if (tab && !tab.classList.contains('active')) tab.click();
  }

  onMutation(() => { switchTab(); restyle(); });
  restyle();
}
