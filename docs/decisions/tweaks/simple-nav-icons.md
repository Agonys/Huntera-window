# Simple nav icons are CSS only

Options → Tweaks → "Simple icons" swaps the pictures of the game's top-bar buttons for Lucide
line icons (`src/game/controllers/NavIcons/`).

- **CSS `content: url(…)` on the game's `<img class="nav-glyph-art">`**, scoped by a class on
  `<html>`. The game re-renders the bar (Angular) at any time; a stylesheet rule keeps applying
  to whatever `<img>` it renders, without a DOM write, a mark or an observer. Switching off is
  removing the class.
- **Looked up by button id** (`#nav-character`, …): the ids are stable, the picture paths may
  change. A button the game removes or renames just keeps its picture.
- **Twitch, Float and Discord keep theirs**: Twitch and Float are already line icons (inline
  `<svg>`), Discord is hidden by default, and Lucide has no brand icons.
- **The icons are copied into the code**, not loaded from a CDN: the game page shouldn't fetch
  anything for us. Their ISC licence is kept in a `/*! */` comment, which esbuild keeps in
  `dist/tweaks.js`.
- **One colour** (`NAV_ICONS.COLOR` in `src/config/game.ts`), the same as the Loot presets
  button, so our buttons and the swapped ones match.
