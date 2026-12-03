import type { GRID_LAYOUTS } from '../../config/ui';

/** Columns × rows of the overview; also how many slots are open. */
export type GridLayout = keyof typeof GRID_LAYOUTS;

export interface AppSettings {
  layout: GridLayout;
}

export interface Grid {
  columns: number;
  rows: number;
}
