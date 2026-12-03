import { APP, MESSAGE_LIMITS } from '../../config/app';
import { GRID_LAYOUTS } from '../../config/ui';
import type { AppSettings, GridLayout } from '../../shared/types';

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

/** Valid settings from anything; what is missing or wrong comes from the fallback. */
export function sanitizeSettings(value: unknown, fallback: AppSettings): AppSettings {
  const { layout, accounts, accountNames } = Object(value) as Record<string, unknown>;

  return {
    layout: isGridLayout(layout) ? layout : fallback.layout,
    accounts: areAccounts(accounts) ? accounts : fallback.accounts,
    accountNames: areNames(accountNames) ? accountNames : fallback.accountNames,
  };
}
