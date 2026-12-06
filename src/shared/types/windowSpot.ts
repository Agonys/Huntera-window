/**
 * Where a game window sits, as a share of the free space: 0 against the left or top edge,
 * 1 against the right or bottom one.
 * @see docs/decisions/tweaks/window-positions.md
 */
export interface WindowSpot {
  x: number;
  y: number;
}

/** By window, e.g. `party-window`. */
export type WindowSpots = Record<string, WindowSpot>;
