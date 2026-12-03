import type { GRID_LAYOUTS } from '../../config/ui';

/** Columns × rows of the overview; also how many slots are open. */
export type GridLayout = keyof typeof GRID_LAYOUTS;

export interface AppSettings {
  layout: GridLayout;
  /** Which account is in which place: every account once. */
  accounts: number[];
  /** The last character name of each account; empty when unknown. */
  accountNames: string[];
}

export interface Grid {
  columns: number;
  rows: number;
}
