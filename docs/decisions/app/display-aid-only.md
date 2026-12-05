# Display aid only

The app shows the views and switches between them. It never sends input to a view you aren't
looking at and never plays for you. The bridge is one-way: the game view reports what the game
shows, and nothing comes back that acts. Reported values are checked by the app before use.

In the interactive overview every tile is in view, so the one you are looking at is the one
under the mouse: your input goes there. See [Interactive overview](interactive-overview.md).

The one thing that comes back is data the player asked for: loot presets saved in another view.
Applying one is still a click in the view in front, sending the same single message as the
game's own Import. See [Loot presets](../tweaks/loot-presets.md).
