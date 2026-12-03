# Plan: TypeScript and cleanup (4.0.0)

Goal: readable, typed code where each feature is easy to find and add.
**No behaviour changes.** Every step is its own commit, and the app works after each one.

## 1. Code style

- **Full names**: `currentAlert`, not `a`; `INVENTORY_SELECTOR`, not `INV_SEL`. Short names are fine only for `x`, `y` and `i` in a trivial loop.
- **No magic numbers**: `OVERVIEW_COLUMNS`, `TILE_GAP_PX`, `TAB_BAR_HEIGHT_PX`. Units go in the name (`_MS`, `_PX`).
- **Blank lines** between different concerns; objects with more than two properties go on several lines.
- **One main function or class per file**. A second or third is fine only if it is very small and used just there.
- **Early returns** over nesting. No statements squeezed onto one line.

ESLint and Prettier enforce what they can: formatting, blank lines, short names, unused code.

### Example

```ts
export function layoutViews(): void {
  if (!appWindow) return;

  const { width: appWidth, height: appHeight } = appWindow.getContentBounds();
  const tile = getTileSize(appWidth, appHeight);

  const focusedBounds = {
    x: 0,
    y: TAB_BAR_HEIGHT_PX,
    width: appWidth,
    height: appHeight - TAB_BAR_HEIGHT_PX,
  };

  slots.forEach(({ view }, slotIndex) => {
    const isFocused = slotIndex === focusedView;

    view.setBounds(isFocused ? focusedBounds : getTileBounds(slotIndex, tile));
    view.setVisible(isFocused || focusedView === OVERVIEW);
    view.webContents.setAudioMuted(!isFocused);

    applyZoom(slotIndex);
  });

  layoutLiveView(focusedBounds);
  layoutOverlay(appWidth, appHeight);

  sendState();
}
```

## 2. Comments and decisions

- Names explain *what*, so there are no comments for that.
- *Why* goes in `docs/decisions.md`: one short section per decision (problem, choice, reason).
- Where code looks wrong or removable but isn't, one line points there:
  `// See docs/decisions.md#guarded-dom-writes`
- A comment in the code itself only when a pointer isn't enough. No file header comments.
- A test checks that every pointer leads to an existing section.

First sections, moved from today's comments and AGENT.md: guarded DOM writes, finding game chunks by
shape, hidden views keep their overview size, total gold without double counting, waste estimate,
data folder and package name, storage key names, drop source guessing.

## 3. Folders

```
docs/decisions.md
src/
  config/        tunable constants
  shared/        types, and utils without Electron, Node or DOM
  app/           Electron main process
    services/    dropStore, iconStore
    utils/
  preload/
  views/
    live/        html, css, ts
    overlay/     html, css, ts
    utils/
  game/
    controllers/
      index.ts
      HuntLootList/
        HuntLootListController.ts
        HuntLootList.styles.ts
    core/        BaseController, Registry
    data/        facts about the game: spell costs, coins, vocations
    services/    gameConnection, priceRules, balanceMeter, lootDrops, ...
    utils/
tests/
```

- **`utils/`**: functions without state (`parseAmount`, `formatGold`, `createNode`).
- **`services/`**: things that keep state or listen to something (drop store, price rules, game connection).
- A helper stays in its file while small; once it grows or is used twice, it moves to `utils/`.
- Each `utils/`, `services/` and `controllers/` has an `index.ts` that only re-exports. Utils of `app` and `game`
  are never mixed, because one runs in Node and the other in the page. Modules inside a folder import each
  other directly, not through their own `index.ts` (avoids import cycles).
- **Naming**: PascalCase for controller folders and class files, camelCase for everything else.
  Only controllers get a folder each.

## 4. Config

Plain typed constants (`as const`), no `loadConfig()`: the main process, game views and Live/overlay
pages are separate programs, and nothing overrides the values.

```
src/config/  app.ts  game.ts  storageKeys.ts  ui.ts
```

```ts
export const DROP_STORE = {
  MAX_DROPS: 1000,
  BUFFER_SIZE: 300,
} as const;
```

- In config: limits, delays, sizes, storage keys. Not in config: selectors and class names (their file),
  game facts (`game/data`).
- Storage keys come out exactly as today (`tm-huntera-minimized`). Keys owned by the game
  (`tibia-web.twitchCloseAsked`) get no prefix. A test covers the full list.

## 5. Controllers and registry

```ts
export abstract class BaseController {
  abstract readonly name: string;

  abstract init(): void;
}

export class Registry {
  private readonly loadedControllers = new Map<string, LoadedController>();

  load(controller: BaseController): void {
    const alreadyLoaded = this.loadedControllers.get(controller.name);

    if (alreadyLoaded) {
      logger.error('Controller is already loaded', {
        name: controller.name,
        loadedAt: alreadyLoaded.loadedAt,
      });
      return;
    }

    try {
      controller.init();
      this.loadedControllers.set(controller.name, { controller, loadedAt: Date.now() });
    } catch (error) {
      logger.error('Controller failed to start', { name: controller.name, error });
    }
  }
}
```

- `name` is written out, because bundlers can rename classes.
- A broken controller is logged and the rest still start. A visible notification comes later.
- `game/main.ts` is only the double-load guard, the game connection and the list of controllers.
- Methods used as callbacks are arrow properties, so `this` isn't lost.
- Big controllers are split: `PriceHighlights` into slot painting, window, rule list, alert settings and styles.

## 6. Types

- Strict from the start.
- `shared/types`: every message between app, preload, views and game (character, drop, state, alert).
- `game/types`: only the parts of the game's objects we use. They are our assumptions, so runtime checks stay.
- `createNode('div', { className, text })` replaces both copies of `el()`.

## 7. Order

| # | Step | Version |
|---|---|---|
| 1 | Smoke test in the repo (fake game, own data folder, no network), and unit tests as helpers move | – |
| 2 | TypeScript build for all four parts, ESLint, Prettier, shared types | – |
| 3 | Config, storage keys, shared utils, `docs/decisions.md` | – |
| 4 | `app`, `preload`, `views` (split `main.js`; CSS out of the HTML) | – |
| 5 | `BaseController`, registry, game services and types | – |
| 6 | Controllers one at a time, smallest first | – |
| 7 | AGENT.md and README, remove leftovers | 4.0.0 |

All on one branch, `refactor/typescript`. The old `.js` and new `.ts` files work side by side until step 7.
Before merging: smoke test, type check, lint, then a check in the real game by you.

## 8. Later, not part of this

- Notification when a controller fails
- Windows `.exe` and updater
- Detached DOM nodes / memory growth
- Twitch blocker misses some cases
