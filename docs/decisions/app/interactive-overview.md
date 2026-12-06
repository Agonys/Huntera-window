# Interactive overview

With Interactive mode on (Settings), the overview's tiles are the game views themselves: the
overlay shrinks to the tab bar, so mouse events reach the view under the cursor, and that
view gets the keyboard as soon as the mouse moves over it (`before-mouse-event`). There is no
click to open a tile; the tabs and Ctrl+1…4 still do.

This keeps the app a display aid: it sends nothing itself. Your own mouse and keyboard go to
the one window under the cursor, the one you are looking at, and one click is still one game
action. See [Display aid only](display-aid-only.md).

The overlay still covers the tiles while views change size (spinners), and only then uncovers
them. Without it, the tile labels, the account menu on tiles and dragging tiles to swap places
are not there; the tabs keep the account menu (right-click).

**Hold Alt to arrange** (a second switch, usable only with Interactive mode on) brings those
back for as long as Alt is held: the overview works as with Interactive mode off, so tiles can
be dragged to swap places or clicked to open. `trackAltKey` watches Alt on every view's
`before-input-event` (game views, Live and the overlay, since any of them may have the keyboard)
and lets the key through; `isInteractiveOverview()` is where both switches and the key meet.
Losing the window's focus counts as letting go, because the key-up then goes elsewhere. Alt only
changes what the overlay covers; it sends nothing to a game view.

The keyboard moves with the mouse, not on a click, because that is how the player asked for it:
typing while the mouse drifts to another window continues in that window.
