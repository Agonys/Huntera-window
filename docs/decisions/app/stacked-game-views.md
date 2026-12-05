# Stacked game views

A switch between views must never show a view while it changes size: its page lays itself out
again, the zoom arrives a moment after the new size, and the game's map is black until it has
drawn again. So every view changes size only where it can't be seen.

- **Character view:** all game views are full size and full zoom, stacked, the focused one on
  top. A switch between characters only changes which one is on top. The covered views stay
  visible: Chromium slows them to about 2 frames per second, so they cost little and their
  picture is always current. Measured (2026-12-05): no more memory than before, 2–2.5 GB.
- **To the overview:** the overlay covers the game area with a spinner per tile first, then
  every view shrinks behind it. The spinners go away together once each view has its new size
  and has drawn a few frames at it (`waitForViewSize`), or after `OVERVIEW_LOADING.TIMEOUT_MS`.
  Views behind the overlay keep drawing at full speed, so this takes about 0.1–0.3 s.
- **From the overview:** the chosen view moves to the bottom of the stack and grows to full
  size there, hidden by the other tiles; the overlay shows a spinner over its tile and covers
  the gaps between tiles. Once it has drawn at full size it goes on top in one step, and the
  others grow behind it.

A newer switch makes a waiting one stale (`transitions`), so a fast click never ends in a mixed
layout.

At about 2 frames per second the covered views count as paused for `frameMonitor`, so the
floating texts they would show meanwhile are skipped. Nobody sees them there.
