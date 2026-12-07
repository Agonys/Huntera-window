# Window positions

The game saves where some windows were left (chat, loot, inventory, character, friends, …): its
drag helper takes a `layoutId`, and the end of a drag sends `{x, y}` in pixels to the server
(`set-window-layout`). About twenty windows have no `layoutId` (Party, Blessings, Quick sell,
Hunt report, Minimap, Report, …), so they open in the game's default place every time.
`WindowPositions` remembers those, and only those (`WINDOW_POSITIONS.WINDOWS`, by class):

- **The game's own saving is left alone**, except for the inventory. Both saving the same
  window would fight, and the game's is on the server, so it follows the account to other
  devices.
- **The inventory is ours too.** The game saves it, but in pixels from the top left: a spot near
  the right edge of a ¼ view (about 1250 px wide) is the middle of a full view (about 2500 px).
  Ours places it after the game does, when it opens and when the view changes size, so its spot
  wins; the game's saved pixels stay on the server for other devices. Until you move it once with
  this on, the game places it as before.
- **Pixels from the nearer edge of the map**, per axis: left or right, top or bottom
  (`{edge: 'start' | 'end', offsetPx}`). The map (`getMapRect`) starts below the game's top bar,
  so a window flush under the top bar or against the right edge stays there at any size (2 × 1
  overview tiles are twice as tall as a full view; the app window itself can be any size), and
  it is kept on screen. Until 1.9.1 a spot was a share of the free space
  (`left / (view width − window width)`); that put a window under the top bar lower in a taller
  view, because the top bar doesn't grow. Old spots still load and place as before, until the
  window is moved again.
- **Saved at the end of a drag on the header**, read after the game's last move; a smaller move
  than `MIN_MOVE_PX` is a click. Nothing is sent to the game: the tweak only reads where you put
  the window and writes its `left`/`top` the way the game's drag does.
- **Restored a few times after opening** (`RESTORE_AT_MS`): the game may place a window next to
  the button that opened it right after showing it. The same after the view changes size: the map's canvas
  resizes a moment after the view, and the game then puts the windows it saves back at its
  saved pixels (seen on the inventory going from a ¼ to a full view). Picking the window up stops the rest.
- **Shared by every game view** (`window-spots.json` in the data folder, like loot presets): the
  views are the same size, so one arrangement fits all four characters. Not in localStorage,
  which is per account.
- **Not on the game's phone layout** (≤ 480 px), where the game doesn't move windows either.
- **Settings → Game views → Remember window positions** turns it off; the saved spots stay.
