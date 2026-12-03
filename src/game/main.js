// Entry point of the tweaks (run in every game view): hooks the game and starts every controller.
// Disable a feature by commenting out its entry in CONTROLLERS.
import { log, warn } from './core/log.js';
import { connectGame } from './core/game.js';
import { collapsibleWindows } from './controllers/collapsible-windows.js';
import { dispatchMiddleClick } from './controllers/dispatch-middle-click.js';
import { shopSellAll } from './controllers/shop-sell-all.js';
import { twitchBlocker } from './controllers/twitch-blocker.js';
import { adventuresScroll } from './controllers/adventures-scroll.js';
import { topBar } from './controllers/top-bar.js';
import { huntLootList } from './controllers/hunt-loot-list.js';
import { huntReportColumns } from './controllers/hunt-report-columns.js';
import { huntReportItemTiles } from './controllers/hunt-report-item-tiles.js';
import { priceHighlights } from './controllers/price-highlights.js';
import { dropAlerts } from './controllers/drop-alerts.js';
import { multiviewFeed } from './controllers/multiview-feed.js';
import { tradeWindowSize } from './controllers/trade-window-size.js';

// localStorage keys of removed features, deleted on start.
const LEGACY_KEYS = [
  'tm-huntera-adventure-scroll', // pre-v2 key format of adventures-scroll
  'tm-huntera-portrait-cache',   // adventures portrait cache (removed 2.7.1)
  'tm-huntera-market-vocation',  // market list filters (removed 2.12.0)
  'tm-huntera-market-offers-only',
];

const CONTROLLERS = {
  collapsibleWindows,  // collapse Chat / Hunt Analyzer / Session loot / Twitch to their headers
  dispatchMiddleClick, // middle-click item: Dispatch -> Sell / Don't dispatch
  shopSellAll,         // "Sell all" on the City Shop Sell tab (+ huntera.sellAll())
  twitchBlocker,       // close the auto-opened Twitch player
  adventuresScroll,    // keep Adventures list scroll positions
  topBar,              // "NPC Shop" + "Auction" buttons, hide logo and premium coins
  huntLootList,        // Hunt details loot: clickable rows, rarity under name, Sell|Depot|Guild switch
  huntReportColumns,   // Last hunt report: optional 3-column layout (summary | damage | loot+supplies)
  huntReportItemTiles, // Last hunt report: loot collected + supplies used as compact tiles
  priceHighlights,     // Inventory: colour slot borders by item value (rules window from the ◈ button)
  dropAlerts,          // banner at the top when a hunt drops an item worth >= the alert threshold
  tradeWindowSize,     // bigger trade window (Store / Npc / Valuables / Auction / RMT)
  multiviewFeed,       // reports character stats, drops and icons to the Live tab
};

// Guard against the script being injected twice into the same page.
if (window.__hunteraTweaksLoaded) {
  warn('already running; skipping second copy');
} else {
  window.__hunteraTweaksLoaded = true;
  for (const k of LEGACY_KEYS) try { localStorage.removeItem(k); } catch { /* blocked storage */ }
  connectGame();

  const started = [];
  for (const [name, init] of Object.entries(CONTROLLERS)) {
    try {
      init();
      started.push(name);
    } catch (err) {
      warn(`controller "${name}" failed to start`, err);
    }
  }
  log(`started: ${started.join(', ')}`);
}
