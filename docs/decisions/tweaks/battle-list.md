# The battle list reads the server's creature messages

The Battle list button in the game's top bar opens a small window with the monsters around you,
most health first: name, health in percent and a bar (`src/game/controllers/BattleList/`).

- **A top-bar button, not a setting.** It's opened and closed during play, like Loot presets,
  so it sits next to it (left of Loot presets, `ensureNavButton`) instead of in Options → Tweaks.
  Its icon is Lucide's `chart-bar-decreasing`: bars sorted longest first, like the list. The
  crossed swords are taken by Hunt in Simple icons.

- **From the game's messages, not the map.** `creature-appear` adds a monster, `creature-health`
  sets its health (a whole percent: the server never sends a monster's hit points),
  `creature-disappear` or 0 % removes it, `creature-resync` and `instance-enter` start over.
  Monsters already there when the tweaks start come from `snapshotRoster()`. Display only: it
  sends nothing.
- **Only what's in view.** The server tells about monsters on other floors and further away than
  the screen. `creature-move` keeps every position, yours too, and the list keeps monsters on
  your floor within 14 × 7 tiles: the game's widest map is 29 × 15 tiles
  (`BATTLE_LIST.VIEW_HALF_*_TILES`). A smaller layout shows less than that, so a monster just
  off its edge can still be listed.
- **Hit points in the tooltip.** Max health per monster comes from the game's Cyclopedia catalog
  once it has it (it asks the server the first time you open the Wiki), else from
  `src/game/data/monsterMaxHealth.ts`, a copy of it taken on 2026-12-07; current hit points are
  max × percent, so about one percent off. Bosses aren't in the catalog: no hit points.
- **Sorted most health first**, then by name, then by who came first, so rows with the same
  health don't swap places. Rows are kept per monster and only moved when out of place; the
  window redraws at most once per frame, and not while it's closed.
- **Only in game.** An open window stays open across logouts, but it shows only while the game's
  top bar is there (`#nav-character`): the login and character screens have none.
- **Open state and position are saved per account** (`tm-huntera-battle-list`), like the game's
  own windows.
