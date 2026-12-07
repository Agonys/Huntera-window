# AGENT.md

Guide for agents working on **Huntera Multiview**: an Electron app for
https://huntera.com.br, a browser MMORPG (Angular client, binary WebSocket protocol). It shows
up to 4 game views in one window and runs UI tweaks (`src/game/`) inside each of them.
TypeScript, bundled by esbuild.

If there is a `MEMORY.md` in this folder, read it too: local notes (release status), not in git.

## Rules

- **Versioning** (`package.json` → `version`, one number for everything). The version names the next release; `gh release list` shows what is published. The first change after a release bumps it:
  - **minor** (`4.0.0 → 4.1.0`): a new feature.
  - **patch** (`4.0.0 → 4.0.1`): a tweak or fix to an existing feature.
  - **major** (`3.x → 4.0.0`): big restructures only.

  Later changes before that release is published keep the number (a feature after a patch bump still makes it the next minor). The release branch is named after it: `release/1.6.0`.
- **Changelog** (`src/config/changelog.mts`): every change a player notices goes into the section of the coming release, in the same commit. Write it for players: what it does, then `steps` that say how to get to it — which window, which button, what it is labelled, where it is. Changes only developers see (build, tests, docs) stay out. A unit test fails if the newest section isn't the version in `package.json`.
- Display aid only: never send input to a view the user isn't looking at, no automation (the game prohibits it: one click of the user is at most one game action), and never more than 4 slots (the game's per-person limit).
- Keep the data folder (`huntera-multiview`) and the package name: changing either logs out every slot. Keep the `tm-huntera-*` storage keys too, or settings are lost.
- Don't build or start the app while the user plays in it. Test in a git worktree (see "Git worktrees").
- The user's game views are live. Don't reload them, and don't leave game settings changed (dispatch routes, analyzer values, …). If a test changes something, restore it.
- Don't hard-code chunk names or minified identifiers. The game redeploys with new hashes, so look things up by shape.
- Keep this file and `docs/decisions/` up to date when you add, move or change files.
- `favicon.svg` belongs to the user; leave it alone.

## Code style

ESLint and Prettier check most of it (`pnpm lint`, `pnpm format`). Beyond that:

- Full, descriptive names. No abbreviations, no one-letter variables.
- Small functions, early returns, a blank line between steps and around blocks.
- One main function or class per file, named after the file. A second or third is fine only if it's a very small helper. A helper that grows or is needed elsewhere moves to `utils/` and is exported from its `index.ts`.
- `utils/` is stateless, `services/` keep state or talk to something outside.
- Selectors, class names and messages are named constants in the file that uses them.
- Numbers to tune go to `src/config/`, with the unit in the name (`POLL_MS`, `ICON_SIZE_PX`).
- CSS of the tweaks lives in `Name.styles.ts`, a function that takes class names and selectors as arguments.
- Comments only when really necessary. A reason gets its own file in `docs/decisions/app/` or `docs/decisions/tweaks/` ([index](docs/decisions/README.md)). The code points to it: `/** @see docs/decisions/tweaks/name.md */` on a declaration, `// See docs/decisions/tweaks/name.md` inside a function. Plain paths, so the editor can open them. Then run `pnpm decisions` to update the index; a unit test checks pointers and index.

## Git workflow

- Work on a branch (`feat/…`, `fix/…`, `docs/…`), never directly on `main` unless the user says so.
- Run the formatters first, then `pnpm check`, and commit only when it passes. One commit per change, with the version in the subject: `feat: help window (4.6.0)`. Several commits can have the same version (see Versioning).
- Commit on the branch when the change is done. Merge and push **only when the user asks**; "merge" alone doesn't mean push. Merge with `git merge --ff-only`.
- The user edits files too. Check `git status` first, never overwrite or revert their changes, and don't commit them unless they ask.
- Leave untracked files that aren't yours out of commits (`git add` by name).

## Git worktrees

Give a worktree its own packages: `git worktree add --detach <folder>`, then `pnpm install --frozen-lockfile` in it (`CI=true` if there's no terminal). Electron downloads itself on first use.

**Never link the main `node_modules` into a worktree and run pnpm there** (even `pnpm exec`). pnpm then reinstalls through the link and replaces the real packages, and Electron's binary disappears from under the running app. If it happened: remove the link, run `CI=true pnpm install --frozen-lockfile` in the main folder, then `node install.js` in `node_modules/electron`, and ask the user to restart the app.

## Commands

```
pnpm start       # build + start the app
pnpm start:only  # start without building
pnpm build       # dist/ only
pnpm dev         # rebuild on change
pnpm typecheck / pnpm lint / pnpm format
pnpm test:unit   # vitest, no Electron
pnpm test:smoke  # the whole app against a fake game (needs xvfb-run and a build)
pnpm decisions   # update docs/decisions/README.md
pnpm run dist    # the Windows installer, into release/ (works on Linux)
pnpm dist:linux  # the Linux AppImage, into release/
pnpm release     # check, build and publish the version as a GitHub release
pnpm check       # all of the above checks
```

- A rebuilt `dist/tweaks.js` is picked up by a view reload; everything else needs a restart.
- `package.json` is CommonJS: Electron's sandboxed preloads must be. The source uses ES modules, always bundled.
- The old userscript is on the `tampermonkey` branch (tag `tampermonkey-final`), frozen.

## Folders

| Folder | What |
|---|---|
| `src/config/` | Everything to tune: `app.ts` (main process), `ui.ts` (layout, Live, default settings), `help.ts` (text of the help window), `changelog.mts` (What's new and the release notes), `logs.ts`, `updates.ts`, `game.ts` (tweaks), `storageKeys.ts` |
| `src/shared/` | Used on both sides: IPC channel names, types, `createNode`, small utils |
| `src/app/` | Electron main process |
| `src/preload/` | Bridges between the main process and each page |
| `src/views/` | The app's own pages: `live/` and `overlay/` |
| `src/game/` | The tweaks, bundled into `dist/tweaks.js` |
| `docs/decisions/` | Why some of the code is the way it is, one decision per file |
| `scripts/` | The index of the decisions, and the release (`releaseNotes.mts` writes its text from the changelog) |
| `install.sh` | Linux install with `curl … \| sh`: the latest AppImage, `~/.local/bin/huntera-multiview`, the menu entry; `--uninstall`. The menu entry's file name must match `desktopName` in `package.json`. |
| `tests/unit/`, `tests/smoke/` | See "Testing" |

## App (`src/app/`)

| File | What it does |
|---|---|
| `main.ts`, `configureApp.ts`, `startApp.ts` | Entry: data folder, debug port, Chromium's low-memory mode, single-instance lock, then window, views and IPC. |
| `state.ts` | What the window shows: slots in the order of their places, the view in front, the open modal, overlay and Live views, and the overview's spinners (`isOverviewLoading`, `openingSlot`). |
| `createWindow.ts` | The one `BaseWindow`. |
| `views/createGameView.ts` | One game `WebContentsView` per account, partition `persist:slotN`, never throttled, no spellcheck. Links to new tabs open in the system browser. |
| `views/createPageView.ts` | The app's own pages (overlay, Live). |
| `views/closeDevToolsByHotkey.ts` | Ctrl+Shift+F12 while DevTools have the keyboard. |
| `layout/` | `layoutViews` places every view for the current mode and mutes all but the focused one: tiles in the overview, otherwise all full size and stacked, the focused one on top (see `docs/decisions/app/stacked-game-views.md`). The overlay covers the tiles in the overview, except in Interactive mode (`isInteractiveOverview`; holding Alt with Hold Alt to arrange counts as off, see `navigation/trackAltKey` and `docs/decisions/app/interactive-overview.md`). `applyZoom`, `getTileSize`, `getFocusedBounds`, `getGrid`, `getOpenAccounts`; `waitForViewSize` and `waitForFrames` wait until a page has drawn. |
| `navigation/` | `focusSlot` (from the overview it grows the view behind the tiles first), `showOverview` (spinners while the views shrink), `focusUnderMouse` (interactive overview: the keyboard follows the mouse), `showLive`, `transitions` (a newer switch makes a waiting one stale), `openModal`, `closeModal`, `handleHotkey` (`before-input-event` of every view), `toggleDevTools`. |
| `ipc/registerIpcHandlers.ts` | Every message from the pages. Game messages count only from our own slots, and their values are cleaned by `sanitizeCharacter` / `sanitizeDrop` / `sanitizeLootPreset` / `sanitizeWindowSpot`. |
| `ipc/readTweaks.ts` | Reads `dist/tweaks.js` fresh on every page load. |
| `ipc/serveItemIcons.ts` | `item-icon://icon/<id>`, so Chromium keeps one decoded copy per item. |
| `services/DropStore.ts` | Drop history, in memory. |
| `services/WindowSpotStore.ts` | Where game windows were left, in `window-spots.json`. Views save through `SAVE_WINDOW_SPOT` (checked by `sanitizeWindowSpot`), and every view gets them (`sendWindowSpots`, and `GET_WINDOW_SPOTS` when a page loads). |
| `services/LootPresetStore.ts` | Loot presets, in `loot-presets.json` in the data folder. Views save and delete through `SAVE_LOOT_PRESET` / `DELETE_LOOT_PRESET` (checked by `sanitizeLootPreset`), and every view gets the list (`sendLootPresets`, and `GET_LOOT_PRESETS` when a page loads). |
| `services/IconStore.ts` | `item-icons.sqlite` (`node:sqlite`) in the data folder. Delete the file to capture icons again. |
| `services/LiveUpdates.ts` | Sends to Live only while it's open: all drops on open, then batches; characters within a frame. |
| `logging/` | `startLogging`: the session log `logs/recent.log`. Console of every page, crashed or hanging pages, uncaught errors. |
| `services/LogFile.ts`, `services/logger.ts` | The log file, and how the app writes to it. An unclean end is kept as `logs/crash-*.log` on the next start. |
| `layout/syncSlots.ts` | Opens, closes and orders slots until they fit the settings. |
| `accounts/` | Which account (partition) is in which place: `swapPlaces`, `showAccountMenu`, `getAccountStatus`. An account is not a place: `Slot.account` is the partition, the index in `appState.slots` the place. |
| `settings/`, `services/SettingsStore.ts` | Changing the app's settings (layout, Interactive mode, game views); saved in `settings.json` in the data folder. `applySettings` asks before it closes a character in game. The window is `SettingsModal` in the overlay: a side menu of pages, each of sections (`createSettingsSection`) of rows (`createSettingRow`); `ToggleSetting` is a switch, `ChoiceSetting` a few buttons side by side (`docs/decisions/app/settings-window.md`). A new setting: `AppSettings`, `DEFAULT_SETTINGS`, `sanitizeSettings`, `SettingsModal`. `AppSettings.gameViews` goes to every game view (`sendGameViewSettings`, and `GET_GAME_VIEW_SETTINGS` when a page loads); the tweaks read it from `viewSettings`. |
| `services/Updater.ts`, `confirmUpdate.ts` | Downloads new releases (installed app only); asks before it restarts. `readyVersion` and `activity` (checking, downloading) go to the overlay: the tab bar shows them in place of the hotkey hint (`renderUpdateButton`, `getUpdateBadge`), and Settings → About too, with its Check for updates button (`updater.check()`, `CHECK_FOR_UPDATES`). Both use `createUpdateBadge`; `result` (newest version, failed) is the line `describeUpdates` shows there. |
| `sendOverlayState.ts` | Sends the `OverlayState` to the overlay. |
| `showWhatsNew.ts` | Opens What's new on the first start of a newer version (`last-version.txt` in the data folder, `getUnseenReleases`); a new install shows nothing. |

`src/preload/game.ts` runs the tweaks in the page (`webFrame.executeJavaScript`, only on the
game's origin), reports the nickname, and exposes `window.hunteraMultiview`.

`src/views/overlay/`: in overview one transparent hit area per tile with its label (and a spinner
while its view changes size, with the gaps between tiles covered), plus the tab bar and its valuable drops (`AlertTicker`). `makeSwappable` drags tiles, `createAccountButton` (▾), `addAccountMenu` (right-click) and `openAccountMenuOnClick` open the account menu. `Modal` is the base of `SettingsModal`, `HelpModal`, `WhatsNewModal` (the changelog; Settings has a button to it) and `ExitModal` (asks before closing the app, which then sends `QUIT_APP`); a new modal also needs its name in `ModalName` and `openModal`. While one is open the overlay covers the whole app. `src/views/live/`: character cards
(`CharacterList` → `CharacterCard` → `VitalBar`), drop log (`DropLog` → `DropRow`, `DropFilters`)
and `GoldPanel`.

## Tweaks (`src/game/`)

`main.ts`: a second copy in the same page is refused, storage keys of removed features are
deleted, `connectGame()` starts looking for the game, and the `Registry` starts every
controller. One that fails is logged and skipped.

The usual pattern of a controller, because the game re-renders constantly (Angular plus
hand-built `innerHTML`): **scan → enhance once (mark it) → sync again**.

### `core/`, `services/`, `utils/`, `data/`, `types/`

| File | What |
|---|---|
| `core/BaseController`, `core/Registry` | A controller has a `name` and `init()`. |
| `services/logger`, `services/storage` | `[huntera-tm]` console output, as text, so it ends up in the session log; guarded localStorage with the `tm-huntera-` prefix. |
| `services/addStyles` | Adds CSS to our one `<style>`. |
| `services/domObserver` | One shared MutationObserver on `<body>`: `onChange` (at once, with the records, before paint) and `onChangedFrame` (once per animation frame). **Guard every write a listener makes.** |
| `services/gameConnection/` | `game.state` (live GameState), `game.onReady`, `game.auctionPrice`, `game.drawItemIcon`, `api` (= `window.huntera`: `auctionPrice`, `priceRules`, `testDropAlert`). Found by shape. `gameScene` (`hookGameScene`): the map's Phaser scene, `instance`, `onInstance`, `skipMethods`. |
| `services/viewSettings` | The app's settings for game views (`AppSettings.gameViews`), now and on every change. |
| `services/frameMonitor` | Whether the page draws frames: `isCatchingUp()` while it's hidden and for a second after. |
| `services/priceRules` | `priceState` (rules, alert settings, window), shared by price highlights and drop alerts. |
| `services/lootDrops` | `onDrop(item, count, 'looted' \| 'session')` for every hunt drop. |
| `services/DropSource` | Which monster a drop came from. |
| `services/ExperienceMeter`, `services/BalanceMeter` | XP/h, and loot/waste of the hunt, with or without the Hunt Analyzer. |
| `services/optionsTab/` | Our "Tweaks" tab in the game's Options window: `optionsTab.addSection({ title, intro, settings })`. |
| `utils/guardedWrites` | `setText`, `setClass`, `setAttribute`, … that write only what differs. |
| `utils/getItemForSlot`, `getItemValue`, `getCarriedItems`, `sessionLoot` | Inventory reading. Value, as the Hunt Analyzer counts it: own value → the item's mode (auction, falling back to NPC; or NPC). |
| `utils/huntReport` | Kinds of sections in the "Last hunt" report. |
| `utils/gameWindows` | `bringToFront`, `keepOnScreen`, `dragWindow` for our own windows; a drag snaps to the map's edges and other windows like the game's (`WINDOW_SNAP`). |
| `utils/ensureNavButton` | Our own button in the game's top bar (a clone of Character), placed again when the game re-renders the bar. Battle list and Loot presets. |
| `utils/createHeaderButton`, `showToast`, `createRecentFlag`, `formatAmount`, `getClosest` | Small helpers. |
| `data/` | Coins, vocations, supply costs and monsters' max health (copies of the game's tables). |
| `types/` | The game's state and messages (only what we use), our console API, price rules. |

### `controllers/` (one folder per feature)

| Folder | Feature | How |
|---|---|---|
| `CollapsibleWindows` | Collapse button (▁/▢) on Chat, Hunt Analyzer, Session Loot and Twitch; double-clicking the header too. | `.tm-collapsed` hides everything but the header. Saved. |
| `DispatchMiddleClick` | Middle-clicking an inventory item toggles Dispatch between Sell and Don't dispatch. | `configureQuickSellItem`, with a toast. |
| `TwitchBlocker` | The Twitch player doesn't open by itself. | Closes the window unless you just clicked a Twitch button. |
| `AdventuresScroll` | Adventures keeps each list's scroll position. | Saved per view; restored a few times after an open. |
| `TopBar` | "NPC Shop" and "Auction" buttons; logo, coins, Discord, Twitch and Float hidden (Options → Tweaks). | Relabels `#nav-store` and clones it; `TradeTabOpener` picks the tab. |
| `NavIcons` | Simple icons: Lucide line icons instead of the top bar's pictures (Options → Tweaks, off by default). | CSS `content: url(…)` on the game's `img.nav-glyph-art`, under a class on `<html>`; the icons are in `simpleNavIcons.ts`. |
| `HuntLootList` | Hunt details loot: the row toggles auto-loot, Dispatch is a Sell \| Depot \| Guild switch. | Drives the game's own hidden controls. |
| `HuntReportColumns` | "Last hunt" in three columns (▥). | Moves the sections into columns, keeping their order to restore it. |
| `HuntReportItemTiles` | Loot and supplies as tiles. | Exact numbers from `huntReport()`, else from the text. |
| `PriceHighlights` | Slot borders by item value, and the ◈ window with the rules and the alert settings. | `paintSlots` colours; `PriceWindow` holds `RuleList` (`startRuleDrag`) and `AlertSettingsForm`. Repaints every second too: values change without a DOM change. |
| `DropAlerts` | A banner for valuable drops, like the game's "RARE DROP". | `createAlertCard`; unit value ≥ the alert threshold. `huntera.testDropAlert()` shows a sample. |
| `TradeWindowSize` | Bigger trade window. | CSS only, not `!important`, so the phone layout still wins. |
| `MultiviewFeed` | Reports characters, drops and item icons to the Live tab. | `CharacterReader` reads, `CharacterReporter` sends on change, `IconReporter` sends each icon once. |
| `FloatingTexts` | Floating texts over the map off (app settings), and never while the view catches up after being hidden. | `gameScene.skipMethods` on the scene's text methods. |
| `Lighting` | Darkness and lights of the map off (app settings). | Gives the scene a copy of its `devVisualFeatures` with `lighting: false`, the game's own switch. |
| `FrameRate` | Frame rate limit and counter (app settings). | Phaser's `loop.setFPSLimit`; counts the game's own steps. |
| `WindowPositions` | Windows the game doesn't save (Party, Blessings, Quick sell, Hunt report, Minimap, …) and the inventory open where they were last moved, in every view (app settings). | Saved at the end of a header drag as pixels from the nearer edges of the map (`windowSpot.ts`), in `window-spots.json` through main (`WindowSpotStore`, `SAVE_WINDOW_SPOT`); restored a few times after opening and on resize. |
| `BattleList` | Battle list: the monsters in view, most health first, with a health bar (top bar, left of Loot presets). | `BattleRoster` follows `creature-*` messages and positions, keeps your floor within 29 × 15 tiles; `BattleListWindow` keeps a row per monster; max health from the live Cyclopedia catalog or `data/monsterMaxHealth.ts`. |
| `LootPresets` | "Save rules" in a hunt's Possible loot, and a "Loot presets" window (top bar, left of Character) shared by every view: expand, Apply, Delete. | `readLootRules` reads like the game's Export; Apply is one `importLootConfig`. The nav button is `ensureNavButton`; `LootPresetsWindow`. |

## Useful game internals (GameState = `game.state`)

- Signals (call them to read): `inventory()` → `{slots, satchel, equipment, gold}`, `shop()`, `npcSellPrices()` (Map itemId → gp), `analyzerValues()` (Map itemId → `{mode: 'npc'|'auction'|'custom', value?}`; unset means npc), `quickSellItemIds()`, `dispatchRoutes()`, `autoLootDisabledItemIds()`, `huntCatalog()` (every hunt with its `loot`), `importLootConfig(entries)` (the Import dialog's one message), `huntReport()`, `marketItems()`.
- Loot messages (on `gs.socket.messages$`): `loot-drop {item}`, `loot-add {item}` / `loot-remove {uid}` / `loot-update {slots}` (Session Loot, signal `gs.loot()`), `hunt-analyzer-update` (session totals of items you took).
- Methods: `configureQuickSellItem(id, enabled, dest)`, `setAnalyzerValue(id, mode, value)`.
- Server messages are handled in `GameState.dispatch(msg)`.
- The map is a Phaser 4 scene (`gameScene.instance`): `game.loop` (`setFPSLimit`, `callback`), `sayTexts`, `tweens`, `textures`. Floating texts: `queueMergedFloat` → `showFloatingText`, `showSayById` → `showIncantation` / `showSpeech`.
- To find how something works, fetch the loaded chunks and grep them in the page: `fetch(url).then(r => r.text())` over `performance.getEntriesByType('resource')`.

## Testing

- **What went wrong in a session:** `logs/recent.log` and `logs/crash-*.log`. Private: they can hold character names.
- **Unit** (`tests/unit/`): logic without Electron, and the pointers to `docs/decisions/`.
- **Smoke** (`tests/smoke/`): starts the built app under xvfb with its own data folder and a fake game (`fakeGame/`), walks through every feature (`scenario.js`) and compares everything it sees with `golden.json`. `createRecorder.cjs` goes on as soon as a step shows the expected result and gives a wrong one 5 s; a step after which nothing may change uses `recordUnchanged` (it always waits), and `read` must not change anything. A difference is a behaviour change: fix it, or update `golden.json` if it's intended. It can't test the real game: `fakeGame/` is our copy and doesn't change with it.
  - **Updating `golden.json`:** look at every difference first. `node tests/smoke/run.mjs --update` rewrites the whole file, also where only the attribute order differs, so keep the old file and take over only the new steps and the values the change was meant to change (a small script that merges the JSON; write it back with 2 spaces, unescaped characters and a final newline). Then the test must pass. Never accept a difference you can't explain.
  - **New steps** go at the end or where they fit; wait for a state with `until`, not a fixed time. Anything that depends on a real time window (like a drop's source) needs an explicit wait.
  - **View order:** `boot.cjs` lists the game views in the order they were opened, not in `contentView.children` order: the view in front is moved to the top of the stack.
  - **One run at a time:** several at once fail to start (probably `xvfb-run` picking the same display). It takes about 22 s, `--update` about a minute.
- **Real game, read-only:** the user starts the app with `MULTIVIEW_DEBUG_PORT=9333`; use the DevTools protocol. It's the only way to see that the game itself changed. Or inject a standalone esbuild bundle of the module under test into a browser tab, and remove what it added afterwards.

## Releasing

- `electron-builder.config.mjs` has the Windows installer and the Linux AppImage, `build/` the icon and `installer.nsh` (skips a check that fails in Wine). One release holds both; each finds its updates in its own file (`latest.yml`, `latest-linux.yml`). The AppImage has its block map inside.
- The release text is every changelog section after the previous published tag (`--dry-run` prints it).
- By hand: `pnpm release` on a clean, pushed `main`. `--dry-run` does everything but publish. Or on GitHub: Actions → Build → Run workflow: Windows and Linux build in parallel; without "Publish" it only builds, with it a last job publishes both. Every installed app updates to a published release, so publish only when the user asks.
- `scripts/release.mts` stops unless `gh` is logged in, the commit is the tip of `origin/main`, `src/` and `build/` have no untracked files, and `latest.yml` and `latest-linux.yml` are for this version.
- Anything the app needs at runtime is bundled into `dist/`; `node_modules` isn't packed.

## Adding a feature

1. `src/game/controllers/MyFeature/MyFeatureController.ts`: a class extending `BaseController`.
2. Export it from `controllers/index.ts` and add it to `registry.loadAll` in `src/game/main.ts`.
3. Add it to the smoke test (fake game + scenario), and unit-test its logic.
4. If a user notices it, add it to `src/config/help.ts`, README and the changelog (with the steps to get to it).
5. Bump the **minor** version unless the coming release already did, run `pnpm check`, and add a row to the controllers table above.
