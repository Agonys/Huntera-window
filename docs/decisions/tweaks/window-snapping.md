# Our windows snap like the game's

The game's own windows snap while you drag them, so ours do too (`dragWindow` in
`src/game/utils/gameWindows.ts`): Battle list, Loot presets and the ◈ price window.

- **The game's rule, copied.** Its drag code (found by shape: `snapTargets` in its window
  module) snaps an edge that comes within 8 px of a target, on each axis on its own, to the
  nearest of four spots: the same left (top) edge, the same right (bottom) edge, or just outside
  either side. Its targets are the map's canvas (no gap) and every other open window (8 px gap).
  `WINDOW_SNAP` holds the two numbers.
- **The map is `.viewport-host canvas`**: it starts below the top bar and fills the rest, so
  "the screen edges" are its edges. Without it (another layout), the window snaps to the page.
- **Measured on every move**, like the game: a few rectangles per pointer event, and windows
  can open or close during a drag.
- `keepOnScreen` still runs at the end of a drag; it only matters for windows that were dragged
  mostly off screen, which snapping doesn't do.
