# Finding game code by shape

Chunk names and minified names change with every update of the game, so nothing is looked up
by name.

- **Game state:** every loaded chunk is imported, looking for a class with
  `configureQuickSellItem` and `dispatch`. `dispatch` is patched once per page, and the first
  server message hands over the live instance.
- **Auction prices** live in a module-level Map. The setter whose source has `.auction)` and
  `.clear()` gives away the Map's name, and the exported `return MAP.get(x)` is the getter.
- **World scene:** a class with `showSayById`, `queueMergedFloat` and `showFloatingText`; see
  [game-scene](game-scene.md).
- **Item icons:** a chunk with `stopIcon=X(` (the rare drop banner) gives away the renderer's
  name, and its import statement the chunk it comes from.
