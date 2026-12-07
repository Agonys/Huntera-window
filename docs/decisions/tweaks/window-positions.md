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
  Ours places it after the game does, when it opens and when the view changes size, so its share
  wins; the game's saved pixels stay on the server for other devices. Until you move it once with
  this on, the game places it as before.
- **A share of the free space, not pixels:** `left / (view width − window width)`, the same for
  the height. 0 is against the left or top edge, 1 against the right or bottom. A window left
  in a corner stays in that corner at any size (2 × 1 overview tiles are twice as tall as a full
  view), and it is never off screen. Plain percentages of the view would push wide windows out.
- **Saved at the end of a drag on the header**, read after the game's last move; a smaller move
  than `MIN_MOVE_PX` is a click. Nothing is sent to the game: the tweak only reads where you put
  the window and writes its `left`/`top` the way the game's drag does.
- **Restored a few times after opening** (`RESTORE_AT_MS`): the game may place a window next to
  the button that opened it right after showing it. Picking the window up stops the rest.
- **Shared by every game view** (`window-spots.json` in the data folder, like loot presets): the
  views are the same size, so one arrangement fits all four characters. Not in localStorage,
  which is per account.
- **Not on the game's phone layout** (≤ 480 px), where the game doesn't move windows either.
- **Settings → Game views → Remember window positions** turns it off; the saved spots stay.
