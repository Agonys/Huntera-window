import type { AppSettings } from '../shared/types';

export const LAYOUT = {
  TAB_BAR_HEIGHT_PX: 40,
  TILE_GAP_PX: 4,
  FULL_ZOOM: 1,
} as const;

export const GRID_LAYOUTS = {
  '1x1': { columns: 1, rows: 1 },
  '2x1': { columns: 2, rows: 1 },
  '2x2': { columns: 2, rows: 2 },
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  layout: '2x2',
  accounts: [0, 1, 2, 3],
  accountNames: ['', '', '', ''],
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
