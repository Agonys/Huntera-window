# Decisions

Why some of the code is the way it is. The code points here with
`// See docs/decisions.md#section`; a unit test checks that every pointer has a section.

# App

## Data folder

The data folder (`huntera-multiview`) holds the logins of all slots, and Chromium derives the
cookie encryption key from the package name. Changing either one logs out every slot, so both
stay the same whatever the app is called. `--user-data-dir` still wins, for test copies.

## Four slots

The game allows at most 4 accounts per person. Never more.

## Single instance

Two copies would share the logins and the icon database. A second launch brings the existing
window forward and quits before it touches the database.

## Display aid only

The app shows the views and switches between them. It never sends input to a view you aren't
looking at and never plays for you. The bridge is one-way: the game view reports what the game
shows, and nothing comes back that acts. Reported values are checked by the app before use.

## Hidden views keep their overview size

Views you can't see keep their overview size and zoom. A switch between overview and one view
then re-renders that view only, instead of all four.

## Zoom after navigation

A navigation resets the zoom, so it is applied again on every `did-finish-load`.

## Backquote hotkey

With Ctrl held, `` ` `` doesn't always arrive as that character (keyboard layouts, dead keys),
so the physical key counts too.

## Drop history

In memory only: it starts empty, and nothing needs cleaning up on disk. New drops collect in a
buffer of 300. When it is full it joins the history and everything beyond the last 1000 goes
at once, so a full history isn't shifted on every drop.

## Live bars are updated in place

Health and mana bars animate their width. Re-creating or moving a bar in the document cancels
the animation, so a card only replaces its header and footer around the bars.

## Total gold

Supplies are paid from the gold and coins go straight into it, so the gold is already up to
date. Only loot that isn't sold yet is added; adding the balance would count things twice.

# Tweaks

## Storage keys

Every key starts with `tm-huntera-`, from the time the tweaks were a Tampermonkey userscript.
A renamed key loses the setting. Keys of removed features are deleted on start.

## Game types

The game's code isn't ours and changes with its updates, so the types list only what we use,
and what may be missing is optional. Check it at runtime all the same.

## Broken controllers

A controller that fails to start is logged and skipped, so one broken feature doesn't take the
others with it. A notification may follow later.

## Finding game code by shape

Chunk names and minified names change with every update of the game, so nothing is looked up
by name.

- **Game state:** every loaded chunk is imported, looking for a class with
  `configureQuickSellItem` and `dispatch`. `dispatch` is patched once per page, and the first
  server message hands over the live instance.
- **Auction prices** live in a module-level Map. The setter whose source has `.auction)` and
  `.clear()` gives away the Map's name, and the exported `return MAP.get(x)` is the getter.
- **Item icons:** a chunk with `stopIcon=X(` (the rare drop banner) gives away the renderer's
  name, and its import statement the chunk it comes from.

## Guarded DOM writes

The game re-renders constantly, so one shared MutationObserver tells the controllers about it.
Writing an attribute or a class queues a mutation record even when nothing changes. An
unguarded write in a listener therefore triggers the listener again, forever. Write only what
differs (`utils/guardedWrites.ts`).

## Options tab

The "Tweaks" tab is built with the game's classes and its `_ngcontent-*` attribute, so the
game's scoped CSS applies. While it is open, the game's selected tab is shown unselected and
its panel is hidden. Clicking a game tab first puts its `aria-selected` back (capture listener,
before Angular renders), so Angular stays in sync with its own state.

## Hidden game controls

In the hunt's loot list the game's own checkbox and select stay in the document, hidden. They
remain the source of truth: our rows and buttons click and change them, then read them back.
They also change in place without a DOM change, hence the timer.

## Adventures scroll

The game scrolls its lists to the top on every open, and renders asynchronously. So a position
is restored a few times, and the game's own scrolling is ignored meanwhile. Only tab buttons
inside `<nav>` identify a view: other pressed buttons (stance, Sell/Depot, sorting) belong to
an item, and would make a new key per click.

## Report sections

Sections of the "Last hunt" report are recognised by their content first, which works in any
language, then by title. In an unknown language the first item section is the loot, because
the game renders loot before supplies.

## Tile wrapping

Whether a tile's total goes to its own line is decided from widths that don't depend on the
current state. Otherwise it would flip back and forth.

## Loot drops

`loot-drop` is an item looted straight to you. `loot-add` is an item in the Session Loot
window, where a stack keeps its uid and the message has the new total: the drop is the
increase. `loot-remove` and `loot-update` only keep those counts in sync. The Hunt Analyzer's
list isn't used, because it misses what you don't take.

## Drop source

Loot messages don't name the monster. We remember recent deaths and pick the closest one whose
cyclopedia loot table has the item. The death may arrive after the loot, so a drop waits a
moment before it is reported. Bosses and event loot aren't listed: for those we are only sure
when a single kind of monster died.

A monster that disappears right after a hit died; otherwise it left the view.

## Experience rate

Without premium there is no Hunt Analyzer, but every account gets its experience messages, so
we add those up. If the page was loaded in the middle of a hunt, only the part we saw counts.
Nothing is shown for the first 30 seconds.

## Waste estimate

Nothing is carried as supplies: potions, runes and ammunition are paid from your gold on each
use, and looted coins go straight into it. Without the Hunt Analyzer, waste is the bigger of:

- small decreases of your gold: covers all supplies, but hides those netted against coins in
  one update;
- the price of the potions and runes used: exact per use, but without ammunition.

A decrease over 5000 at once isn't supplies (bank, shop, …). `data/supplyCosts.ts` is a copy of
the game's own table, which can't be reached at runtime: update it when the prices change.

Loot is every drop, minus what is still in the Session Loot window.

## Instant stats

Stats are reported when a message that changes them arrives, so the Live bars move at once.
Not in the message handler itself: it may run before the game has applied the message. A poll
every second covers what no message announces (experience per hour, hunt name, connection).

## Item icons

The game's renderer sets a sprite strip (a blob, one frame per animation phase) as the
*background* of the canvas. We wait for it and copy out the first frame.

## Alert lifetime

The timer of an alert is the CSS animation of its lifetime bar. Hovering pauses the animation,
so it also keeps the alert on screen.
