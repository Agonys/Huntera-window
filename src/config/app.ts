export const GAME_URL = 'https://huntera.com.br';

export const APP = {
  /** @see docs/decisions/app/data-folder.md */
  DATA_FOLDER: 'huntera-multiview',
  SETTINGS_FILE: 'settings.json',
  LOOT_PRESETS_FILE: 'loot-presets.json',
  WINDOW_SPOTS_FILE: 'window-spots.json',
  /** The version that ran last, so the next start knows it was updated. */
  LAST_VERSION_FILE: 'last-version.txt',
  ICON_DATABASE: 'item-icons.sqlite',
  WINDOW_TITLE: 'Huntera Multiview',
  WINDOW_WIDTH_PX: 1600,
  WINDOW_HEIGHT_PX: 900,
  /** @see docs/decisions/app/four-slots.md */
  SLOT_COUNT: 4,
} as const;

export const DROP_STORE = {
  MAX_DROPS: 1000,
  BUFFER_SIZE: 300,
} as const;

export const ICON_STORE = {
  MAX_ICON_BYTES: 64 * 1024,
} as const;

export const LIVE_UPDATES = {
  DROPS_INTERVAL_MS: 250,
  CHARACTERS_INTERVAL_MS: 16,
} as const;

export const MESSAGE_LIMITS = {
  NAME_LENGTH: 64,
  ITEM_NAME_LENGTH: 128,
  MIN_ALERT_MS: 500,
  MAX_ALERT_MS: 60_000,
} as const;

/** @see docs/decisions/tweaks/loot-presets.md */
/** @see docs/decisions/tweaks/window-positions.md */
export const WINDOW_SPOTS = {
  MAX_WINDOWS: 50,
  NAME_PATTERN: /^[a-z][a-z-]{0,39}$/,
  /** Further from an edge than any screen is wide. */
  MAX_OFFSET_PX: 20_000,
} as const;

export const LOOT_PRESETS = {
  MAX_PRESETS: 200,
  MAX_RULES: 300,
} as const;
