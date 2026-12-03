# Options tab

The "Tweaks" tab is built with the game's classes and its `_ngcontent-*` attribute, so the
game's scoped CSS applies. While it is open, the game's selected tab is shown unselected and
its panel is hidden. Clicking a game tab first puts its `aria-selected` back (capture listener,
before Angular renders), so Angular stays in sync with its own state.
