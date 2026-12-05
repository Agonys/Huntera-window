# Loot presets

The game's loot list (Hunt → Prepare your hunt → Possible loot) can be exported as a code and
imported on another character. Loot presets do the same without copying codes: **Save rules**
next to Export and Import stores the list's rules in the app, and every game view lists them
under **Loot presets** at the left of the top bar's buttons.

- **What is saved:** for each item of the hunt, the same as the game's Export: picked up or not
  (`autoLootDisabledItemIds`), and Sell, Depot, Guild or nothing (`quickSellItemIds`,
  `dispatchRoutes`). Coins are left out, as in the Export: they are always picked up.
- **Where:** `loot-presets.json` in the data folder, in the main process, so every account sees
  the same list. Saving the same place from the same character replaces the old preset. Main
  checks everything a view sends, and names the character itself; the view's own name is used
  only while main doesn't know it yet (for a moment after a page load).
- **Apply** sends the list with the game's own `importLootConfig`: one click, one message, the
  same one the Import dialog sends. The place is only a label: the rules are for items, wherever
  they drop. The game's dialog only sends the open hunt's items; a preset has only its own
  hunt's items anyway.
- Nothing is applied by itself, and nothing reaches a view you aren't using: Apply is a click
  in the view in front (see [Display aid only](../app/display-aid-only.md)).
