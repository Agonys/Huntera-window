# Adventures scroll

The game scrolls its lists to the top on every open, and renders asynchronously. So a position
is restored a few times, and the game's own scrolling is ignored meanwhile. Only tab buttons
inside `<nav>` identify a view: other pressed buttons (stance, Sell/Depot, sorting) belong to
an item, and would make a new key per click.
