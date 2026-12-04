# Frame rate

Each game view draws 60 times a second (the game sets Phaser's limit to 60), even as a small tile
in the overview. Every frame costs CPU and GPU time, and memory: a view grows by
about 6 MB a minute while it draws, while a hidden one stays flat.

- **The limit** is Phaser's own: `game.loop.setFPSLimit(n)`. "Game" puts back the limit the game
  had (remembered per loop), not 0: that's no limit, as often as the screen refreshes. Set again
  for a new scene, and only when it differs, because it restarts the loop.
- **The counter** counts the game's real frames by wrapping `loop.callback` (the game's step).
  Phaser's `actualFps` counts every screen refresh, also the ones its limit skips.
