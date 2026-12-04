# Floating texts

Damage, healing and experience numbers, spell words and speech are drawn over the map. The game
creates them in `queueMergedFloat` → `showFloatingText` and `showSayById`, and fades them out with
tweens. These three methods are skipped:

- **When the setting is off.** Only the drawing: the chat and the game's own logs still get
  everything.
- **While the view draws no frames, and for a second after.** A hidden or covered view (another
  slot in front, another workspace, a minimized window) gets no animation frames, so the game
  stops too. The server's events keep coming, and when the view draws again the game creates a
  text for each of them at once: hundreds of them, and a jump of several hundred MB of memory.
  None of them would be seen anyway: they'd be about fights that ended while nobody watched.

`showHitById` isn't skipped: it also plays the hit's effect.
