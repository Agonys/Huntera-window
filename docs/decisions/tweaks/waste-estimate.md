# Waste estimate

Nothing is carried as supplies: potions, runes and ammunition are paid from your gold on each
use, and looted coins go straight into it. Without the Hunt Analyzer, waste is the bigger of:

- small decreases of your gold: covers all supplies, but hides those netted against coins in
  one update;
- the price of the potions and runes used: exact per use, but without ammunition.

A decrease over 5000 at once isn't supplies (bank, shop, …). `data/supplyCosts.ts` is a copy of
the game's own table, which can't be reached at runtime: update it when the prices change.

Loot is every drop, minus what is still in the Session Loot window.
