# Huntera Multiview

Up to 4 Huntera accounts in one window. It's a display aid: it shows the views and
switches between them, and never sends input to a view you aren't looking at.

- **Overview:** 2×2 grid of live game views, zoomed to 50% so the game keeps its
  desktop layout. Clicking a tile opens it; the click never reaches the game.
- **Focus:** one view fills the window under a thin bar (Overview button + slot buttons).
- **Hotkeys** (in any view): `Alt+1…4` open a slot, `Alt+0` / ``Alt+` `` back to the
  overview, `Ctrl+Shift+F12` DevTools of the view in front.
- **Separate logins:** each slot has its own persistent storage partition
  (`persist:slot1…4`), so cookies (`tw_session`) and localStorage are per slot, like four
  browser profiles. Data lives in `~/.config/huntera-multiview/Partitions/slotN`.
- Hidden slots keep running (`backgroundThrottling: false`). Only the focused slot plays
  sound; everything is muted in the overview.
- Links that open a new tab (Twitch, Discord…) go to your system browser.

## Run

```sh
cd multiview
pnpm install
pnpm start
```

Electron 45 downloads its Chromium build on first start (~270 MB, into `node_modules`).

Dev: `MULTIVIEW_DEBUG_PORT=9333 pnpm start` exposes every view over the DevTools
protocol (`http://127.0.0.1:9333/json/list`).

## Files

| File | What it does |
|---|---|
| `src/main.js` | Main process: one `BaseWindow`, four game `WebContentsView`s (one partition each) and a transparent overlay view on top. `layout()` places them for overview or focus mode, sets zoom and mute. Hotkeys via `before-input-event` on every view. Single-instance lock. |
| `src/overlay.html`, `src/overlay.js` | Overlay page: in overview, one transparent hit-area per tile with its label; in focus mode, the top bar. Rebuilt from the `state` message (`{ focused, slots, tile }`). |
| `src/overlay-preload.js` | The overlay's only bridge: `window.multiview.focusSlot(i)`, `.overview()`, `.onState(fn)`. Game views get no preload. |

## Not yet

- Injecting the userscript (`../dist/huntera.user.js`) into each view.
- Status overlay per tile (HP, hunting, drops), from the userscript through a preload bridge.
