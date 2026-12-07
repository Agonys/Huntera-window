export const GAME_CONNECTION = {
  MAX_ATTEMPTS: 30,
  RETRY_MS: 2000,
} as const;

/** The world scene's chunk may load only when a character enters the game. */
export const GAME_SCENE = {
  RETRY_MS: 2000,
  /** Then it's a warning, and the search goes on slower. */
  WARN_AFTER_ATTEMPTS: 300,
  SLOW_RETRY_MS: 10_000,
} as const;

export const FRAMES = {
  /** No frame for this long: the view is hidden or covered. */
  PAUSE_MS: 500,
  /** After a pause the game works off what came in meanwhile. */
  CATCH_UP_MS: 1000,
  COUNTER_UPDATE_MS: 1000,
} as const;

/** Our icons in the game's top bar. */
export const NAV_ICONS = {
  COLOR: '#e0c080',
} as const;

/** @see docs/decisions/tweaks/window-positions.md */
export const WINDOW_POSITIONS = {
  /**
   * Classes of the windows the game doesn't save a position for, and of those it saves in
   * pixels that don't fit another view size (inventory).
   */
  WINDOWS: [
    'inventory-window',
    'party-window',
    'blessings-window',
    'quick-sell-window',
    'hunt-report-window',
    'minimap-window',
    'report-window',
    'alerts-window',
    'imbuement-window',
    'trade-session-window',
  ],
  /** After a window opens or the view changes size: the game may still place it once more. */
  RESTORE_AT_MS: [0, 50, 150, 300, 600],
  /** The game's phone layout, where windows aren't moved. */
  SMALL_SCREEN_QUERY: '(max-width: 480px), (max-height: 480px)',
  /** A smaller move is a click on the header, not a drag. */
  MIN_MOVE_PX: 1,
} as const;

export const PRICE_RULES = {
  SAVE_DELAY_MS: 250,
  DEFAULT_RULE: { min: 1000, max: 9999, color: '#9ece6a' },
  NEW_RULE_COLOR: '#e0af68',
  DEFAULT_ALERT: { enabled: true, ruleId: null, threshold: 10_000, durationMs: 6000 },
  MIN_ALERT_DURATION_MS: 500,
} as const;

export const EXPERIENCE_METER = {
  WARM_UP_MS: 30_000,
  KEEP_MS: 12 * 3_600_000,
} as const;

export const BALANCE_METER = {
  /** A bigger drop in gold at once isn't supplies. */
  MAX_SUPPLY_COST: 5000,
} as const;

export const DROP_SOURCE = {
  /** A death this long before the drop still counts. */
  DEATH_WINDOW_MS: 1500,
  /** The death message may come after the loot. */
  SETTLE_MS: 400,
  /** A monster that vanishes this soon after a hit has died. */
  HIT_WINDOW_MS: 2000,
  EXTRA_KEEP_MS: 1000,
} as const;

export const ADVENTURES_SCROLL = {
  SAVE_DELAY_MS: 300,
  IGNORE_GAME_SCROLL_MS: 700,
  RESTORE_AT_MS: [50, 150, 300, 550],
} as const;

export const DROP_ALERTS = {
  MAX_VISIBLE: 4,
  EXIT_MS: 300,
  MIN_VALUE: 1,
  DEFAULT_COLOR: '#b991ed',
} as const;

export const MULTIVIEW_FEED = {
  POLL_MS: 1000,
  MIN_GAP_MS: 50,
  ICON_SIZE_PX: 64,
  ICON_TIMEOUT_MS: 10_000,
  ICON_POLL_MS: 50,
  RATE_ROUNDING: 100,
} as const;

export const TIMINGS = {
  TWITCH_CLICK_MS: 2000,
  TRADE_TAB_WAIT_MS: 1500,
  LOOT_LIST_SYNC_MS: 500,
  PRICE_REPAINT_MS: 1000,
} as const;

/** Our windows snap like the game's own. @see docs/decisions/tweaks/window-snapping.md */
export const WINDOW_SNAP = {
  /** How close an edge has to come before it snaps. */
  DISTANCE_PX: 8,
  /** The space left between two windows that snap side by side. */
  GAP_PX: 8,
} as const;

/** @see docs/decisions/tweaks/battle-list.md */
export const BATTLE_LIST = {
  /** The game's widest map is 29 × 15 tiles around you; only your floor counts. */
  VIEW_HALF_WIDTH_TILES: 14,
  VIEW_HALF_HEIGHT_TILES: 7,
  WIDTH_PX: 220,
  /** From the right edge and the top, where it first opens. */
  START_MARGIN_PX: 16,
  START_TOP_PX: 80,
  /** Bar colours from this much health up, highest first. */
  BAR_COLORS: [
    { fromPercent: 60, color: '#4caf50' },
    { fromPercent: 30, color: '#e0c040' },
    { fromPercent: 10, color: '#e07030' },
    { fromPercent: 0, color: '#d03030' },
  ],
} as const;
