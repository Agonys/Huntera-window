/** How far a window sits from one edge of the map, in CSS pixels. */
export interface EdgeOffset {
  edge: 'start' | 'end';
  offsetPx: number;
}

/**
 * One axis of a spot: the distance from the nearer edge of the map (left or right, top or
 * bottom). A plain number is a spot saved before 1.10.0: a share of the free space, 0 against
 * the left or top edge, 1 against the right or bottom one.
 */
export type AxisSpot = EdgeOffset | number;

/**
 * Where a game window sits.
 * @see docs/decisions/tweaks/window-positions.md
 */
export interface WindowSpot {
  x: AxisSpot;
  y: AxisSpot;
}

/** By window, e.g. `party-window`. */
export type WindowSpots = Record<string, WindowSpot>;
