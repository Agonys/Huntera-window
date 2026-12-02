# Huntera Tweaks

Tampermonkey userscript for huntera.com.br. Source is regular ES modules in `src/`, bundled by esbuild into a single userscript.

## Setup

```sh
pnpm install
pnpm build   # dist/huntera.user.js + dist/huntera.loader.user.js
pnpm dev     # same, rebuilding whenever src/ changes
```

### Tampermonkey (dev: loads the bundle from disk)

1. Browser extensions page → Tampermonkey → Details → enable **Allow access to file URLs**.
2. Remove the old Huntera script(s) from Tampermonkey.
3. Create a new script and paste in `dist/huntera.loader.user.js`. You only do this once.
4. Run `pnpm dev`, edit code, reload the game tab.

The loader is just a header with `@require file:///…/dist/huntera.user.js`. Version and metadata come from `build.mjs` and `package.json`.

To install without file-URL access, paste `dist/huntera.user.js` itself into Tampermonkey instead. It's self-contained, but you'll need to re-paste it after each build.

## Layout

See [AGENT.md](AGENT.md) for what each file does and how it works, plus the versioning rules.

## Adding a feature

1. Create `src/controllers/my-feature.js`:
   ```js
   import { css, onMutation } from '../core/dom.js';
   import { game } from '../core/game.js';

   export function myFeature() {
     // ...
   }
   ```
2. Import it in `src/main.js` and add it to `CONTROLLERS`.
3. Bump the minor version in `package.json` (patch for tweaks) and run `pnpm build`.

`onMutation` callbacks must guard their own DOM writes. For example, set `el.hidden` only when the value actually differs: the observer watches those attributes, and an unguarded write would trigger the callback again every frame.
