# Accounts and places

An account is a storage partition (`persist:slot1` to `slot4`): its login, settings and cookies.
A place is a position in the window: tile, tab and hotkey. `settings.accounts` says which account
is in which place, always all four exactly once. The layout shows the first places; the accounts
in the others are closed.

So changing what a place shows is always a swap of two places. Two open views just trade places,
without a reload. Swapping with a closed account closes one view and opens the other, and asks
first if a character is in game.

Whether a closed account is logged in is known from the game's login cookie (`tw_session`, which
a fresh visit doesn't get). Only whether it exists is checked, its value is never read. It may
still be refused by the game, for example after a password change.

The partition of an account never changes: it holds the login.

Tiles aren't redrawn during a drag, because new tiles would end it. After a swap the focused place
may show another view, so that view gets the keyboard. Saving keeps the newest character names,
because one may have been remembered while the confirmation was open.
