import type { FRAME_RATE_LIMITS, GRID_LAYOUTS } from '../../config/ui';

/** Columns × rows of the overview; also how many slots are open. */
export type GridLayout = keyof typeof GRID_LAYOUTS;

/** Frames per second of a game view; 0 leaves the game's own limit. */
export type FrameRateLimit = (typeof FRAME_RATE_LIMITS)[number];

/** What every game view gets: the tweaks apply them in the page. */
export interface GameViewSettings {
  /** Damage, healing and experience numbers, spell words and speech over the map. */
  floatingTexts: boolean;
  /** Darkness below ground and in caves, and the light of characters, items and spells. */
  lighting: boolean;
  frameRateLimit: FrameRateLimit;
  showFrameRate: boolean;
  /** Windows the game forgets open where they were left, see docs/decisions/tweaks/window-positions.md */
  rememberWindowPositions: boolean;
}

export interface AppSettings {
  layout: GridLayout;
  /** Which account is in which place: every account once. */
  accounts: number[];
  /** The last character name of each account; empty when unknown. */
  accountNames: string[];
  gameViews: GameViewSettings;
  /** In the overview the tiles are played in place instead of opened by a click. */
  interactiveOverview: boolean;
  /** In the interactive overview, holding Alt works as if it were off. */
  holdAltToArrange: boolean;
}

export interface Grid {
  columns: number;
  rows: number;
}
