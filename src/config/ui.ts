export const LAYOUT = {
  TAB_BAR_HEIGHT_PX: 32,
  TILE_GAP_PX: 2,
  OVERVIEW_COLUMNS: 2,
  OVERVIEW_ROWS: 2,
  OVERVIEW_ZOOM: 0.5,
  FULL_ZOOM: 1,
} as const;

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
