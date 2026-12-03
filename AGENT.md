# AGENT.md

Guide for agents working on **Huntera Multiview**: an Electron app for
https://huntera.com.br/game, a browser MMORPG (Angular client, binary WebSocket
protocol). It shows up to 4 game views in one window and runs UI tweaks
(`src/game/`, plain ES modules bundled by esbuild) inside each of them.

## Rules

- **Versioning** (`package.json` → `version`, one number for the app and the tweaks). Bump it on every change:
  - **minor** (`2.6.3 → 2.7.0`): a new feature.
  - **patch** (`2.6.3 → 2.6.4`): a tweak or fix to an existing feature.
  - **major** (`2.x → 3.0.0`): big restructures only, like the move from a Tampermonkey userscript to an Electron app (3.0.0).
- After changing `src/game/`, run `pnpm build`; a view reload picks it up. Don't build or start the app while the user plays in it: test in a copy (see "Testing").
- Display aid only: never send input to a view the user isn't looking at, no automation, and never more than 4 slots (the game's per-person limit).
- Keep the data folder (`huntera-multiview`) and the package name: changing either logs out every slot. Keep the `tm-huntera-*` storage keys too, or settings are lost.
- Keep `AGENT.md` (this file) and the `CONTROLLERS` comments in `src/game/main.js` up to date when you add or change files.
- The user's game views are live. Don't reload them, and don't leave game settings changed (dispatch routes, analyzer values, …). If a test changes something, restore it. Test by injecting a standalone esbuild bundle of the module under test (see "Testing").
- Don't hard-code chunk names or minified identifiers. The game redeploys with new hashes, so look things up by shape (see `core/game.js`).

## Build & run

```
pnpm start   # build the tweaks + start the app
pnpm build   # dist/tweaks.js only
pnpm dev     # same, rebuilding on change
```

- `build.mjs`: esbuild, `src/game/main.js` → `dist/tweaks.js` (IIFE, target chrome120).
- `package.json` is CommonJS for the Electron side (sandboxed preloads must be); `src/game/` is ES modules, always bundled.
- The tweaks run in the page context (`webFrame.executeJavaScript`), so they reach game objects and `window` directly.
- `README.md` covers features and setup for humans. `favicon.svg` belongs to the user; leave it alone.
- The old userscript is on the `tampermonkey` branch (tag `tampermonkey-final`), frozen.

## App files

| File | What it does |
|---|---|
| `src/app/main.js` | Main process: one `BaseWindow`, four game `WebContentsView`s (one partition each) and a transparent overlay view on top. `layout()` places them for overview or focus mode, sets zoom and mute. Hotkeys via `before-input-event` on every view. Single-instance lock. Pins the data folder to `huntera-multiview`. |
| `src/views/overlay.html`, `overlay.js` | Overlay page: in overview, one transparent hit-area per tile with its label; plus the tab bar. Rebuilt from the `state` message (`{ focused, slots, tile }`). |
| `src/preload/overlay.js` | The overlay's only bridge: `window.multiview.focusSlot(i)`, `.overview()`, `.live()`, `.onState(fn)`. |
| `src/preload/game.js` | Game views' preload: on `DOMContentLoaded`, only on `https://huntera.com.br`, asks main for the tweaks (`tweaks-source`, sync IPC; main reads `dist/tweaks.js` fresh and answers only its own slots) and runs it in the page with `webFrame.executeJavaScript`. Also sends the nickname (`.header-character-name`) to main (`character-name`) when it changes. Exposes `window.hunteraMultiview`, which `multiview-feed.js` uses to report character data, drops and icons. |
| `src/views/live.html`, `live.js`; `src/preload/live.js` | Live tab. Main sends `live` messages only while it's open: the full history on open, then batches of new drops (at most every 250 ms). Character data goes separately (`live-characters`), within a frame. Icons load from `item-icon://icon/<id>`, so Chromium keeps one decoded copy per item. |
| `src/app/drop-store.js` | Drop history (1000 + 300 buffer), in memory only. |
| `src/app/icon-store.js` | `item-icons.sqlite` (built-in `node:sqlite`): item id → PNG blob, in the data folder. Delete the file to capture icons again. |

## Tweaks (`src/game/`)

`src/game/main.js` is the entry point:
1. A `window.__hunteraTweaksLoaded` guard stops a second copy from running.
2. It deletes `LEGACY_KEYS`, the localStorage keys of removed features (add a removed feature's keys there).
3. `connectGame()` exposes `window.huntera` and starts looking for the game's state service.
4. It starts every controller in `CONTROLLERS`, each in its own try/catch.

Controllers are functions that set up CSS, DOM observers and listeners. Most of them react to DOM changes, because the game re-renders constantly (Angular plus hand-built `innerHTML`). The usual pattern is **scan → enhance once (mark with a `data-tm-*` flag) → re-sync**.

### `src/game/core/` (shared helpers)

| File | What | How |
|---|---|---|
| `log.js` | `log` / `warn` with the `[huntera-tm]` prefix | console wrappers |
| `storage.js` | `get(key, fallback)` / `set` (JSON), `setRaw` (for keys the game itself reads), `debounced(key, getValue, ms)` | localStorage, every access in try/catch. All our keys start with `tm-huntera-` |
| `dom.js` | `css(text)`, `onMutation(fn, {raf})`, `toast(x, y, text, ok)`, `recentFlag(ms)` | `css` appends to one `<style id="huntera-tm-style">`. `onMutation` uses **one** shared MutationObserver on `<body>` (childList, subtree, characterData, attributes `hidden/class/title/aria-selected/aria-pressed`). Subscribers run either synchronously with the records (before paint) or once per animation frame (`raf: true`). **Guard every write a subscriber makes**: `setAttribute`/`classList` queue records even when nothing changes, which causes infinite loops. |
| `game.js` | `game.state` (live GameState), `game.onReady(fn)`, `game.auctionPrice(itemId)`, `game.drawItemIcon(itemId, canvas, count, onMissing)`, `api` (= `window.huntera`), `connectGame()` | GameState lookup: dynamically `import()` every loaded `/chunk-*.js` (URLs from `performance` resource entries) and find the exported class whose prototype has `configureQuickSellItem` + `dispatch`. Patch `proto.dispatch` once per page with a `proto.__tmHooks` list, so the first server message hands over the live instance. Auction prices live in a module-level Map outside GameState. `findAuctionPrice()` finds the exported setter whose source contains `.auction)` + `.clear()`, reads the Map's local name from it, then picks the exported getter `function x(e){return MAP.get(e)}` (`mapGetter`). Item icons: `findItemIcon()` finds a chunk whose source has `stopIcon=X(` (the rare-drop banner), resolves X through that chunk's `import{… as X}from"./chunk-….js"` and imports it. The function draws by setting the canvas background to a sprite blob. `api` holds: `gameState`, `socketService`, `ws`, `send(msg)`, `onMessage(fn)`, `auctionPrice`, plus anything controllers add (`sellAll`, `priceRules`, `testDropAlert`). |
| `inventory.js` | `SLOT_SELECTOR`, `itemForSlot(slotEl)`, `itemValue(itemId)` | Slot → item: `data-pack=i` → `inventory().slots[i]`, `data-satchel=i` → `.satchel[i]`, `data-equip=name` → `.equipment[name]`. Value, in Hunt Analyzer order: custom `analyzerValues().get(id).value` → the item's mode (`auction` → `game.auctionPrice`, falling back to NPC; `npc`/unset → `npcSellPrices()`). Returns `undefined` when there's no price. |
| `price-rules.js` | `priceState` `{rules: [{id, min, max, color}], alert: {enabled, ruleId, threshold, durationMs}, open, pos}`, `pricesChanged()` (save + notify), `persistPrices()`, `onPricesChanged(fn)`, `ruleFor(value)`, `alertRule()`, `alertThreshold()`, `parseAmount` / `formatAmount`, `newRuleId()` | One shared state for price highlights and drop alerts, saved in `tm-huntera-price-rules`. `ruleFor`: first rule with min ≤ value ≤ max; an item with no price only matches rules whose min is empty. Alert threshold = the linked rule's min (`alert.ruleId`), otherwise `alert.threshold`. |
| `options.js` | `registerOptions({ title, intro, settings: [{ label, description, get(), set(on) }] })` | Adds a "Tweaks" tab to the game's Options window (`section.options-settings`) and a panel with one on/off switch per setting. Tab and panel are built with the game's classes (`options-section-intro`, `options-setting`, `options-switch`) and its `_ngcontent-*` attribute (read from `.options-tabs`) so the scoped CSS applies; re-added on rAF mutation. Opening ours: remembers the game's selected tab, sets it `aria-selected=false`, adds `.tm-options-active` (CSS hides the game's `.options-entries`). Clicking a game tab (capture listener) removes the class and restores that `aria-selected`, keeping Angular's view in sync. |
| `balance-meter.js` | `trackBalance()`, `huntBalance(gs)`, `sessionLootWorth(gs)` | Loot/waste of the hunt (keyed by `huntSessionStartedAt()`) without premium. Supplies are paid from gold per use and coins go straight into gold, so waste = max(gold decreases ≤ 5000 in `inventory-delta`/`player-inventory`, own `creature-say {kind: 'spell', itemId}` uses × `USE_COST`, a copy of the game's table: update when prices change). Loot = drops − what's still in Session Loot. Uses `huntAnalyzer()` when present (our estimate stays in `estimate`). Total gold in Live = gold + `unsold` (gold + balance would double count). |
| `exp-meter.js` | `trackExperience()`, `experienceRate(gs)` → `{perHour, estimated}` or null | XP/h of the current hunt. Premium: from `huntAnalyzer()`. Otherwise sums own `experience-gain {playerId, value}` messages since `huntSessionStartedAt()` (both reach free accounts; `hunt-analyzer-update` probably doesn't), or since the script loaded if later. Null before 30 s. |
| `loot-drops.js` | `onDrop((item, count, where) => …)` | Every hunt drop, from `gs.socket.messages$`: `loot-drop` = auto-looted (`'looted'`); `loot-add` = into Session Loot (`'session'`), counting the increase of that uid's stack (uid → count map, synced by `loot-remove` / `loot-update`, seeded from `gs.loot()`). The Hunt Analyzer's loot list only counts items you take, so it isn't used. |
| `drop-source.js` | `trackDeaths()`, `dropSource(itemId, at)`, `SETTLE_MS` | Infers the monster an item dropped from (loot messages don't say). Remembers recent monster deaths (`creature-health` ≤ 0, or `creature-disappear` within 2 s of a `creature-hit`), then picks the closest in time whose `cyclopediaCatalog().monsters[].loot` has the item; null when unsure. |
| `hunt-report.js` | `REPORT_SEL`, `sectionKind(section, all)` → `'damage' \| 'kills' \| 'loot' \| 'supplies' \| null`, `reportSections(win)` | Classifies "Last hunt" sections by their content (`.hunt-report-bar` = damage, `.hunt-report-kill` = kills), then by title regex (EN/PT). Item sections with an unknown title: the first is loot, the second supplies. |

### `src/game/controllers/` (one feature each)

| File | Feature | How |
|---|---|---|
| `collapsible-windows.js` | Collapse/expand button (▁/▢) on Chat, Hunt Analyzer, Session Loot and Twitch (collapsing hides the player, the stream keeps playing). Double-clicking the header also toggles. | Adds `.tm-collapse-btn` to `section.chat-panel / .hunt-analyzer-window / .loot-window / .twitch-window` headers. `.tm-collapsed` hides everything except the header. State is saved in `tm-huntera-minimized`. |
| `dispatch-middle-click.js` | Middle-clicking an inventory item toggles its Dispatch destination between Sell and Don't dispatch. | `auxclick` (button 1) on `SLOT_SELECTOR`, then `itemForSlot`. If the route is sell, calls `gs.configureQuickSellItem(id, false)`. Otherwise, if the NPC buys it (`npcSellPrices`), calls `configureQuickSellItem(id, true, 'sell')`. Shows a toast. Blocks middle-button autoscroll on slots. |
| `shop-sell-all.js` | "Sell all (N gp)" button on the City Shop Sell tab, also `huntera.sellAll()`. | Button in `.shop-window > nav.tabs`, shown only on the Sell tab. Eligible items: backpack items the shop buys, excluding sell-locked, bound, imbued and tiered ones. Asks for confirmation, then calls `gs.sellShopItem(itemId, amount)` once per item type, 120 ms apart. |
| `twitch-blocker.js` | Stops the Twitch player from opening and playing by itself. | Closes `section.twitch-window` when it appears without a recent click on `#nav-twitch` / `.hud-status-twitch` (`recentFlag`). Sets the game's `tibia-web.twitchCloseAsked='1'` so it closes without asking. |
| `adventures-scroll.js` | The Adventures window keeps each list's scroll position between opens. | Saves scrollTop per view key (window `*-view` classes + active tab buttons inside `<nav>` only; stance, Sell/Depot and sort buttons are ignored so they don't mint new keys) plus the container's class, in `tm-huntera-adventure-scroll-v2`. On open or view change it restores several times over ~550 ms, and ignores the game's own scroll resets while restoring. |
| `top-bar.js` | "Store" becomes "NPC Shop" (no glow) and opens the trade window on the NPC tab. An "Auction" button next to it opens the same window on the Auction tab. Hides the logo, the premium coins pill and the Discord/Twitch/Float nav buttons. | Relabels `#nav-store` and removes the `nav-glow`/`nav-chase` classes. `#tm-nav-auction` is a `cloneNode` of `#nav-store` (keeps the `_ngcontent` attributes so the game CSS applies; icon hue-rotated), re-added if Angular re-renders; its click clicks `#nav-store` (or just the tab when the window is already open). The pending tab (`npc`/`auction`, 1.5 s) is clicked as `.trade-tab[data-tab=…]` once the window shows. Hides `.header-brand, .header-coin-group, #nav-ticket, #nav-twitch, #nav-pip` with `html:not(.tm-show-<key>) <sel>` rules; each can be shown again from Options → Tweaks → Top bar (`registerOptions`), saved in `tm-huntera-top-bar` as `{logo, coins, discord, twitch, pip}`. |
| `hunt-loot-list.js` | Hunt details "possible loot" list: the whole row toggles auto-loot (checkbox hidden), rarity sits under the name, and Dispatch is a Sell \| Depot \| Guild segmented control (clicking the active option again sets Don't dispatch). | The game's own controls stay hidden in the DOM as the source of truth. Row click → clicks `.hunt-loot-auto`. Segment click → sets `select.hunt-loot-dispatch` value and dispatches `change`. `syncSegment` re-syncs on rAF mutations and every 500 ms (values also change in place). The header row is hidden. |
| `hunt-report-columns.js` | "Last hunt" report: ▥ toggles a three-column layout (summary + kills \| damage + supplies \| loot). | Moves the body's children into three `.tm-report-cols` by `sectionKind` (`COLUMN_OF_KIND`). `data-tm-order` restores the original order when the layout is turned off. Re-wraps synchronously after each `innerHTML` render. `.tm-report-wide` widens the window and keeps it on screen. Saved in `tm-huntera-report-columns`. |
| `hunt-report-item-tiles.js` | Loot collected and Supplies used shown as compact tiles: icon, name, then `qty × unit \| total` (the total wraps to its own line when it doesn't fit). | Restyles each `.hunt-report-item` into a tile. Exact numbers come from `gs.huntReport().report.loot / .supplies`, matched by name, with a fallback that parses the displayed gold. A ResizeObserver decides whether the line fits or gets the `wrapped` class. |
| `price-highlights.js` | Inventory slots get a coloured border by item value. A ◈ button in the Inventory header opens a "Price highlights" window with rules (min–max gp → colour), which can be added, deleted and reordered by dragging, plus the "Valuable drop alert" settings (on/off, min value as a custom amount or linked to a rule's min, duration in ms, a Test button). | Uses `itemValue(itemId)` (unit value) and `ruleFor` from `core/price-rules.js`. Marks slots with `data-tm-price` + `--tm-price-color` (guarded writes). Repaints on rAF mutations, on `onPricesChanged`, and every 1 s, because analyzer values change without any DOM change. The window is built in JS to mimic `.inventory-window` styles; it's draggable, brings itself to the front above open windows, and saves its open state and position. Rules are reordered with pointer events on the ⠿ handle. Console: `huntera.priceRules`. |
| `drop-alerts.js` | A banner at the top centre when a drop is worth at least the alert threshold, styled after the game's "RARE DROP" notice (`app-boss-drop-notice`, compact variant). It stays up for `alert.durationMs`, pauses while hovered, stacks up to 4, and its accent colour comes from the rule that matches the value. | Gets drops from `core/loot-drops.js`. Alerts when `itemValue` (unit) ≥ `max(1, alertThreshold())`. The icon comes from `game.drawItemIcon`. The timer is the lifetime bar's CSS animation (`animationend` closes the banner). Console: `huntera.testDropAlert()` previews it with your most valuable carried item. |
| `multiview-feed.js` | Feeds the Live tab with character stats, drops and item icons. | Reports through `window.hunteraMultiview` (exposed by `src/preload/game.js`). Stats are reported when the game gets a stat message (`STAT_MESSAGES`, at most every 50 ms), plus a 1 s poll for the rest (Live updates its cards in place, so bar widths animate) from `gs.playerStats()` (`level`, `experience / experienceNeeded`) and `gs.creature(myPlayerId).vocation`, sent on change, plus HP, mana, regen, `inventory().gold`, capacity and carried weight (sum of `weight × count` in backpack, satchel, equipment; 1/100 oz), hunt loot/waste/balance (`balance-meter.js`; null outside a hunt), XP/h and time to level (`exp-meter.js`), Session Loot worth, stamina, hunt name (`inHunt()`, `instance().scenarioId` in `huntCatalog()`), `death()` and `socket.status()`. Drops come from `onDrop`, with unit value, rule colour and whether the drop alert applies. Icons: asks `needsIcon(id)` once per item, then draws with `game.drawItemIcon` and copies the first frame of the background blob into a 64×64 PNG. |
| `trade-window-size.js` | The trade window (Store / Npc / Valuables / Auction / RMT) is bigger. | CSS `section.trade-window { width: min(1480px, 96vw); height: min(900px, 90vh) }`: more specific than the game's 1120×680 rule but not `!important`, so the phone layout still wins. |

## Useful game internals (GameState = `huntera.gameState`)

- Signals (call them to read): `inventory()` → `{slots, satchel, equipment, gold}` (item: `{uid, itemId, count, name, weight, …}`), `shop()`, `npcSellPrices()` (Map itemId → gp), `analyzerValues()` (Map itemId → `{mode: 'npc'|'auction'|'custom', value?}`; unset means npc), `quickSellItemIds()`, `dispatchRoutes()`, `autoLootDisabledItemIds()`, `huntReport()`, `marketItems()`.
- Loot messages (on `gs.socket.messages$`): `loot-drop {item}` (auto-looted to you), `loot-add {item}` / `loot-remove {uid}` / `loot-update {slots}` (the Session Loot window, signal `gs.loot()`), `hunt-analyzer-update {loot, supplies, lootValue, …}` (session totals of items you took).
- Methods: `configureQuickSellItem(id, enabled, dest)`, `sellShopItem(id, amount)`, `setAnalyzerValue(id, mode, value)`.
- `gs.socket.send({type, …})` takes plain objects and handles the binary encoding. `gs.socket.messages$` is an RxJS stream of decoded server messages. Server messages are handled in `GameState.dispatch(msg)` (a big `switch (msg.type)`).
- To find how something works, fetch the loaded chunks and grep them in the page, e.g. `fetch(url).then(r => r.text())` over `performance.getEntriesByType('resource')`.

## Testing

- App: copy the project to the scratchpad, point `GAME_URL` at a fake page, and run it with its own data folder: `xvfb-run -a electron <copy> --user-data-dir=<copy>/ud --ozone-platform=x11`.
- Real game, read-only: the user starts the app with `MULTIVIEW_DEBUG_PORT=9333`; use the DevTools protocol.
- Tweaks in a browser tab, when the user has a DevTools MCP connected: build a small entry that imports `connectGame` and the module under test, bundle it with `node_modules/.bin/esbuild entry.js --bundle --format=iife --outfile=…` (in the scratchpad), and inject it with `evaluate_script` (`format: "script"`, `sourcePath`).
- Read state through `window.huntera` / `game.state`, check the DOM, take screenshots.
- Test copies stay in the tab until it reloads. Remove the UI they added, and restore any localStorage you overwrote.

## Adding a feature

1. `src/game/controllers/my-feature.js` exporting `myFeature()`. Use `css`, `onMutation` and `storage` from `core/`, and `game` for state.
2. Import it in `src/game/main.js` and add it to `CONTROLLERS` with a one-line comment.
3. Bump the **minor** version, run `pnpm build`, and add a row to the controllers table above.
