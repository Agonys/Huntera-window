import type { AppSettings } from '../shared/types';

export const LAYOUT = {
  TAB_BAR_HEIGHT_PX: 40,
  TILE_GAP_PX: 4,
  FULL_ZOOM: 1,
} as const;

/** Going to the overview: the tiles show a spinner until every view has drawn at its new size. */
export const OVERVIEW_LOADING = {
  /** Frames a view draws at its new size before it counts as ready. */
  READY_FRAMES: 3,
  /** Shown anyway after this long. */
  TIMEOUT_MS: 1500,
} as const;

export const GRID_LAYOUTS = {
  '1x1': { columns: 1, rows: 1 },
  '2x1': { columns: 2, rows: 1 },
  '2x2': { columns: 2, rows: 2 },
} as const;

/** The choices in the settings; 0 leaves the game's own limit (60). */
export const FRAME_RATE_LIMITS = [0, 30, 20, 15] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  layout: '2x2',
  accounts: [0, 1, 2, 3],
  accountNames: ['', '', '', ''],
  gameViews: {
    floatingTexts: true,
    lighting: true,
    frameRateLimit: 0,
    showFrameRate: false,
    rememberWindowPositions: true,
  },
  interactiveOverview: false,
  holdAltToArrange: false,
};

export const APP_COLORS = {
  BACKGROUND: '#1a1b26',
  TRANSPARENT: '#00000000',
} as const;

export const TAB_BAR_ALERTS = {
  MAX_WAITING: 10,
  QUEUED_DURATION_MS: 2500,
} as const;

export const LIVE_CARDS = {
  LOW_HEALTH_PERCENT: 30,
  LOW_STAMINA_MINUTES: 180,
  MAX_STAMINA_MINUTES: 720,
  MAX_LEVEL_TIME_MINUTES: 6000,
} as const;

export const LIVE_DEFAULT_SETTINGS = {
  merge: true,
  minOn: false,
  min: '1000',
};
