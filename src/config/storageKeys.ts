/** @see docs/decisions/tweaks/storage-keys.md */
export const STORAGE_PREFIX = 'tm-huntera-';

export const STORAGE_KEYS = {
  ADVENTURES_SCROLL: 'adventure-scroll-v2',
  COLLAPSED_WINDOWS: 'minimized',
  PRICE_RULES: 'price-rules',
  HUNT_REPORT_COLUMNS: 'report-columns',
  TOP_BAR: 'top-bar',
  SIMPLE_NAV_ICONS: 'simple-nav-icons',
  BATTLE_LIST: 'battle-list',
} as const;

export const REMOVED_STORAGE_KEYS = [
  'adventure-scroll',
  'portrait-cache',
  'market-vocation',
  'market-offers-only',
] as const;

export const GAME_STORAGE_KEYS = {
  TWITCH_CLOSE_ASKED: 'tibia-web.twitchCloseAsked',
} as const;

export const LIVE_SETTINGS_KEY = 'live';
