# The game's world scene

The map is a Phaser scene. Its class isn't exported under a stable name, and the game keeps no
global reference to it or to the Phaser game.

- **Finding the class:** by shape, like the rest (`showSayById`, `queueMergedFloat`,
  `showFloatingText`). Its chunk may load only when a character enters the game, so the search
  repeats for a while.
- **The instance:** every method of the prototype is wrapped until the first call, which hands
  over `this` and puts them all back. The scene's methods run all the time, so this takes
  a moment. Phaser binds `update` when the scene starts, so wrapping it alone wouldn't work.
- **Skipping methods:** a skipped method is wrapped for good. The wrapper also hands over `this`,
  so a new scene (after a logout) is noticed on its first call.
