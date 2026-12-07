# Huntera Multiview

Desktop app (Electron) for huntera.com.br: up to 4 accounts in one window, with UI tweaks
built into every game view. It's a display aid: it shows the views and switches between
them, and never sends input to a view you aren't looking at.

- **Overview:** grid of the live game views, zoomed out so the game keeps its desktop layout. Clicking a tile opens it; the click never reaches the game.
- **Interactive mode** (⚙): the overview's tiles are played in place instead. Mouse and keyboard go to the tile under the mouse; tabs and `Ctrl+1…4` open one full size. Tile labels and dragging tiles are off in this mode; tabs keep the account menu. With **Hold Alt to arrange** also on, holding Alt brings them back until you let go.
- **Settings** (⚙ at the right end of the tab bar), in three pages (General, Game views, About): the layout, 1×1, 2×1 or 2×2. It is also how many
  game views are open; closing one with a character in game asks first. It also shows the
  app's version and whether an update is waiting, and **Check for updates** looks for one now
  (a version that is found downloads by itself).
- **Game views** (also in ⚙), for all of them at once: floating texts over the map (damage,
  healing and experience numbers, spell words, speech) on or off, lighting (the darkness below ground and in caves) on or off, a frame rate limit (30, 20 or
  15 per second instead of the game's 60; less saves CPU, GPU and memory) and a frame rate counter. A hidden or covered
  view never creates floating texts, so it doesn't show hundreds at once when it's back.
- **Help** (? next to it): hotkeys and everything worth knowing while playing (`src/config/help.ts`).
- **What's new:** opens once after an update with what changed and how to get to it; ⚙ → What's new opens it again (`src/config/changelog.mts`, also the text of the GitHub release).
- **Close the app** (the red button in the top right corner): asks first, because free accounts stop
  when their game view closes; premium accounts keep hunting, or train offline in a city.
- **Accounts and places:** drag a tile onto another one in the overview to swap them, without a
  reload. Clicking a tile's label (or right-clicking a tile or tab) picks which account this place shows; the
  menu says which accounts are in game, logged in or not logged in. With 1×1 and 2×1 the ▾ is on
  the tabs too.
- **Focus:** one view fills the window under the tab bar.
- **Live:** each slot's character (name, vocation, level, progress, HP, mana, stamina, capacity,
  current hunt or Idle, XP/h (`~` = estimated without premium) and time to level; red when dead or disconnected) and a log of everything the characters
  drop: item, value (price-highlight colours), monster, who, when. Filters: character, item/monster search,
  minimum unit value (toggle). "Merge same items" shows one row per item and character. The last 1000 drops are kept: new ones
  collect in a 300-entry buffer, and when it fills they join the history and the oldest
  beyond 1000 go at once. The history is kept in memory only and starts empty.
  Item icons are captured once per item into `item-icons.sqlite`, in the data folder.
  Beside the log: total gold of all characters (current + unsold loot of the running hunt), with profit, waste
  and balance per character. `~` = counted by the tweaks (no premium); otherwise from the Hunt Analyzer.
- **Tab bar** (always visible): Overview (not with 1×1), the open slots, Live, help and settings. In focus mode its centre shows
  valuable drops of any slot (`item - price - character`), by each slot's own drop alert settings.
- **Hotkeys** (in any view): `Ctrl+1…4` open a slot, `Ctrl+5` Live, `Ctrl+0` / ``Ctrl+` `` back to the
  overview, `Ctrl+Shift+F12` DevTools of the view in front (again to close them).
- **Separate logins:** each account has its own persistent storage partition
  (`persist:slot1…4`), so cookies (`tw_session`) and localStorage are per account, like four
  browser profiles. Data lives in `~/.config/huntera-multiview/Partitions/slotN`.
- Slots are labelled with the character's name (`No character` until one is in game); in overview the label sits in the tile's corner nearest the middle of the window.
- Slots keep running when you can't see them (`backgroundThrottling: false`). In focus mode all
  views are full size and stacked, so switching between slots is instant; views change size
  only behind a spinner, going to or from the overview. Only the focused slot plays sound;
  everything is muted in the overview.
- Links that open a new tab (Twitch, Discord…) go to your system browser.
- **Loot presets:** in the game, Hunt → Prepare your hunt → Possible loot → **Save rules** keeps
  that hunt's loot rules (picked up or not; Sell, Depot, Guild or nothing) with the character's
  name and the time, for every account. **Loot presets** (left of the top bar's buttons) lists
  them; click one to see its items, **Apply** sets them on the character in front, as the
  game's own Import would. Saved in `loot-presets.json` in the data folder.
- **Window positions** (⚙ → Game views): game windows the game doesn't save (Party, Blessings,
  Quick sell, Hunt report, Minimap, …) and the inventory open where they were last moved, in every view. Kept as the
  distance from the nearer edges of the map, so a window stays in its corner at any size; in
  `window-spots.json`.
- **Simple icons:** Options → Tweaks → Top bar icons swaps the pictures of the game's top-bar
  buttons for [Lucide](https://lucide.dev) line icons (ISC licence), per account.
- **Battle list:** the Battle list button in the game's top bar (left of Loot presets) opens
  a small window with the monsters on your screen, most health first: name, health in percent and a bar; hit points in the tooltip.
  Read from the game's own messages; it sends nothing.
- **Window snapping:** Battle list, Loot presets and the ◈ price window snap to the map's edges
  and to other windows within 8 px while you drag them, like the game's own windows.
- **Huntera Tweaks built in:** every game view runs the tweaks in `src/game/` (what each does: [AGENT.md](AGENT.md)).
  Settings are per account (each has its own localStorage).

## Run

```sh
pnpm install
pnpm start        # builds, then starts the app
pnpm start:only   # start without rebuilding
pnpm dev          # rebuild whenever a source file changes
```

After changing the tweaks, rebuild and reload the view: it reads `dist/tweaks.js` fresh on
every page load. Everything else is also built into `dist/` and needs a restart.

Electron downloads its Chromium build on first start (~270 MB, into `node_modules`).

Dev: `MULTIVIEW_DEBUG_PORT=9333 pnpm start` exposes every view over the DevTools
protocol (`http://127.0.0.1:9333/json/list`).

## Installers

```sh
pnpm run dist                     # release/Huntera-Multiview.exe (Windows), on Linux too
pnpm dist:linux                   # release/Huntera-Multiview.AppImage (Linux)
pnpm release                      # checks, builds both and publishes them as a GitHub release, with the changelog as its text
node scripts/release.mts --dry-run  # the same without publishing
```

Or on GitHub: Actions → Build → Run workflow. The installed app updates itself from the
releases: it downloads in the background and installs when you click Restart or close it.
The Windows installer isn't signed, so Windows warns about it.

The latest version always has the same links:

- Windows: https://github.com/Agonys/Huntera-window/releases/latest/download/Huntera-Multiview.exe
- Linux: https://github.com/Agonys/Huntera-window/releases/latest/download/Huntera-Multiview.AppImage

On Linux, install it with one command (for your user only, no sudo):

```sh
curl -fsSL https://raw.githubusercontent.com/Agonys/Huntera-window/main/install.sh | sh
curl -fsSL https://raw.githubusercontent.com/Agonys/Huntera-window/main/install.sh | sh -s -- --uninstall
```

[`install.sh`](install.sh) puts the AppImage in `~/.local/share/huntera-multiview/`, the command
`huntera-multiview` in `~/.local/bin/`, and an entry in the app menu. The AppImage updates by
replacing itself. Uninstalling keeps the logins. `HUNTERA_APPIMAGE=release/Huntera-Multiview.AppImage sh install.sh`
installs a local build instead.

The app uses the same data folder as `pnpm start` (`~/.config/huntera-multiview`), so the logins
are shared, and only one of the two can run at a time.

This is an unofficial tool, not made by or connected to Huntera.

## Logs

`logs/recent.log` has everything the app, the tweaks and the pages reported in this session
(for the pages: warnings and errors). It is cleared on the next start, unless the session
crashed: then it is kept as `logs/crash-<time>.log` (the last 10). The files stay on your
computer; read them before you share them.

## Layout

| Folder | What |
|---|---|
| `src/app/` | Electron main process: window, views, drop history, icon cache |
| `src/preload/` | Bridges between the main process and each page |
| `src/views/` | The app's own pages: Live tab and overlay |
| `src/game/` | The tweaks: run inside the game page, bundled into `dist/tweaks.js` |
| `src/config/` | Everything to tune: sizes, timings, limits |
| `src/shared/` | Types and helpers used by all of them |

[AGENT.md](AGENT.md) says what each part does, how the code is written and how versions work.
[docs/decisions](docs/decisions/README.md) says why some of it is the way it is.

## Develop

```sh
pnpm check   # types, lint, unit tests and the smoke test
pnpm format
```

The smoke test starts the built app under `xvfb-run` against a fake game and compares what
it sees with `tests/smoke/golden.json`.

## Adding a tweak

1. Create `src/game/controllers/MyFeature/MyFeatureController.ts`:
   ```ts
   import { BaseController } from '../../core';

   export class MyFeatureController extends BaseController {
     readonly name = 'myFeature';

     init(): void {
       // ...
     }
   }
   ```
2. Export it from `src/game/controllers/index.ts` and add it to `src/game/main.ts`.
3. Bump the minor version in `package.json` (patch for tweaks) and run `pnpm check`.

## Tampermonkey version

Until 2.18.0 the tweaks were a Tampermonkey userscript. That version is kept on the
`tampermonkey` branch (tag `tampermonkey-final`); it gets no new features.

## License

[MIT](LICENSE). `favicon.svg` is the game's and not covered by it.
