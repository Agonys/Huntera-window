# Lighting

Below ground (floor 8 and deeper) and in instances the game marks as caves, the game covers the
map with a dark layer and paints light onto it: a 6.5-tile light around your character, the
brightest light of your equipment, a small glow on every creature, lit items on the map (torches,
lamps), and short flashes of spell effects and missiles. Their size and colour come from the
`light` flags in the game's appearance data; the server sends nothing about light. On the
surface there is no darkness.

The setting turns all of it off with the game's own switch, not by skipping its methods:

- The scene reads `devVisualFeatures.lighting` on every frame (`updateLighting`). When it's false,
  it hides the dark layer and still drops the spell lights that ended. Skipping `updateLighting`
  instead would leave the last dark layer on screen and let the spell lights pile up.
- `devVisualFeatures` is a frozen object the game only replaces in its developer mode. We give
  the scene a copy with `lighting: false` and put the game's own object back when the setting is
  on again; both are kept per scene, so a new scene starts from what the game gave it.
- Turned on again, the darkness fades back in by itself (the game fades it over 180 ms).

Off also saves work: the dark layer is redrawn on every frame that a light changes, and many
spells at once change it on every frame.
