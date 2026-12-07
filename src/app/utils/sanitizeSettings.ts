import { APP, MESSAGE_LIMITS } from '../../config/app';
import { FRAME_RATE_LIMITS, GRID_LAYOUTS } from '../../config/ui';
import type { AppSettings, FrameRateLimit, GameViewSettings, GridLayout } from '../../shared/types';

function isGridLayout(value: unknown): value is GridLayout {
  return typeof value === 'string' && Object.hasOwn(GRID_LAYOUTS, value);
}

/** Every account exactly once. */
function areAccounts(value: unknown): value is number[] {
  if (!Array.isArray(value) || value.length !== APP.SLOT_COUNT) return false;

  return Array.from({ length: APP.SLOT_COUNT }).every((_, account) => value.includes(account));
}

function areNames(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length !== APP.SLOT_COUNT) return false;

  return value.every(
    (name) => typeof name === 'string' && name.length <= MESSAGE_LIMITS.NAME_LENGTH,
  );
}

function isFrameRateLimit(value: unknown): value is FrameRateLimit {
  return FRAME_RATE_LIMITS.some((limit) => limit === value);
}

function sanitizeGameViews(value: unknown, fallback: GameViewSettings): GameViewSettings {
  const { floatingTexts, lighting, frameRateLimit, showFrameRate, rememberWindowPositions } =
    Object(value) as Record<string, unknown>;

  return {
    floatingTexts: typeof floatingTexts === 'boolean' ? floatingTexts : fallback.floatingTexts,
    lighting: typeof lighting === 'boolean' ? lighting : fallback.lighting,
    frameRateLimit: isFrameRateLimit(frameRateLimit) ? frameRateLimit : fallback.frameRateLimit,
    showFrameRate: typeof showFrameRate === 'boolean' ? showFrameRate : fallback.showFrameRate,
    rememberWindowPositions:
      typeof rememberWindowPositions === 'boolean'
        ? rememberWindowPositions
        : fallback.rememberWindowPositions,
  };
}

/** Valid settings from anything; what is missing or wrong comes from the fallback. */
export function sanitizeSettings(value: unknown, fallback: AppSettings): AppSettings {
  const { layout, accounts, accountNames, gameViews, interactiveOverview, holdAltToArrange } =
    Object(value) as Record<string, unknown>;

  return {
    layout: isGridLayout(layout) ? layout : fallback.layout,
    accounts: areAccounts(accounts) ? accounts : fallback.accounts,
    accountNames: areNames(accountNames) ? accountNames : fallback.accountNames,
    gameViews: sanitizeGameViews(gameViews, fallback.gameViews),
    interactiveOverview:
      typeof interactiveOverview === 'boolean' ? interactiveOverview : fallback.interactiveOverview,
    holdAltToArrange:
      typeof holdAltToArrange === 'boolean' ? holdAltToArrange : fallback.holdAltToArrange,
  };
}
