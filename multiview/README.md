# Huntera Multiview

Up to 4 Huntera accounts in one window. It's a display aid: it shows the views and
switches between them, and never sends input to a view you aren't looking at.

- **Overview:** 2×2 grid of live game views, zoomed to 50% so the game keeps its
  desktop layout. Clicking a tile opens it; the click never reaches the game.
- **Focus:** one view fills the window under the tab bar.
- **Live:** each slot's character (name, vocation, level, progress, HP, mana, stamina, capacity,
  current hunt or Idle, XP/h (`~` = estimated without premium) and time to level; red when dead or disconnected) and a log of everything the characters
  drop: item, value (price-highlight colours), monster, who, when. Filters: character, item/monster search,
  minimum unit value (toggle). "Merge same items" shows one row per item and character. The last 1000 drops are kept: new ones
  collect in a 300-entry buffer, and when it fills they join the history and the oldest
  beyond 1000 go at once. Every drop is appended to `drops.log` (tab-separated:
  time, character, count, item id, item name, unit value, colour, monster); the history is restored from it on start.
  Item icons are captured once per item into `item-icons.sqlite`.
  Beside the log: total gold of all characters (current + unsold loot of the running hunt), with profit, waste
  and balance per character. `~` = counted by the tweaks (no premium); otherwise from the Hunt Analyzer.
- **Tab bar** (always visible): Overview, the four slots, Live. In focus mode its centre shows
  valuable drops of any slot (`item - price - character`), by each slot's own drop alert settings.
- **Hotkeys** (in any view): `Ctrl+1…4` open a slot, `Ctrl+5` Live, `Ctrl+0` / ``Ctrl+` `` back to the
  overview, `Ctrl+Shift+F12` DevTools of the view in front.
- **Separate logins:** each slot has its own persistent storage partition
  (`persist:slot1…4`), so cookies (`tw_session`) and localStorage are per slot, like four
  browser profiles. Data lives in `~/.config/huntera-multiview/Partitions/slotN`.
- Slots are labelled `Huntera - <nickname>` (just `Huntera` until a character is in game); in overview the label sits in the tile's top-right corner.
- Hidden slots keep running (`backgroundThrottling: false`) at their overview size and zoom, so
  switching re-renders one view instead of four. Only the focused slot plays
  sound; everything is muted in the overview.
- Links that open a new tab (Twitch, Discord…) go to your system browser.
- **Huntera Tweaks built in:** every game view runs the userscript (`../dist/huntera.user.js`),
  like Tampermonkey with `@grant none`. Settings are per slot (each has its own localStorage).

## Run

```sh
cd multiview
pnpm install
pnpm start        # builds the userscript in the project root, then starts the app
pnpm start:only   # start without rebuilding
```

After changing the userscript: `pnpm build` in the project root, then reload the view
(it reads the file fresh on every page load).

Electron 45 downloads its Chromium build on first start (~270 MB, into `node_modules`).

Dev: `MULTIVIEW_DEBUG_PORT=9333 pnpm start` exposes every view over the DevTools
protocol (`http://127.0.0.1:9333/json/list`).

## Files

| File | What it does |
|---|---|
| `src/main.js` | Main process: one `BaseWindow`, four game `WebContentsView`s (one partition each) and a transparent overlay view on top. `layout()` places them for overview or focus mode, sets zoom and mute. Hotkeys via `before-input-event` on every view. Single-instance lock. |
| `src/overlay.html`, `src/overlay.js` | Overlay page: in overview, one transparent hit-area per tile with its label; plus the tab bar. Rebuilt from the `state` message (`{ focused, slots, tile }`). |
| `src/overlay-preload.js` | The overlay's only bridge: `window.multiview.focusSlot(i)`, `.overview()`, `.live()`, `.onState(fn)`. |
| `src/game-preload.js` | Game views' preload: on `DOMContentLoaded` (like `@run-at document-idle`), only on `https://huntera.com.br`, asks main for the userscript text (`userscript-source`, sync IPC; main reads `../dist/huntera.user.js` fresh and answers only its own slots) and runs it in the page with `webFrame.executeJavaScript`. Also sends the nickname (`.header-character-name`) to main (`character-name`) when it changes. Exposes `window.hunteraMultiview`, which the userscript's `multiview-feed.js` uses to report character data, drops and icons. |
| `src/live.html`, `src/live.js`, `src/live-preload.js` | Live tab. Main sends `live` messages only while it's open: the full history on open, then batches of new drops (at most every 250 ms). Character data goes separately (`live-characters`), within a frame. Icons load from `item-icon://icon/<id>`, so Chromium keeps one decoded copy per item. |
| `src/drop-store.js` | Drop history (1000 + 300 buffer), `drops.log` append and restore. |
| `src/icon-store.js` | `item-icons.sqlite` (built-in `node:sqlite`): item id → PNG blob. Delete the file to capture icons again. |

## Not yet

- Status overlay per tile (HP, hunting).
