import { MESSAGE_LIMITS } from '../../config/app';
import type { ReportedDrop } from '../../shared/types';
import { toName, toNameOrNull, toNumberOrNull } from './sanitize';

type Unchecked<T> = { [K in keyof T]?: unknown };

const { ITEM_NAME_LENGTH, MIN_ALERT_MS, MAX_ALERT_MS } = MESSAGE_LIMITS;

function toCount(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : 1;
}

function toColorOrNull(value: unknown): string | null {
  return typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value) ? value : null;
}

function toAlertMs(value: unknown): number | null {
  const alertMs = toNumberOrNull(value);

  if (alertMs === null) return null;

  return Math.min(MAX_ALERT_MS, Math.max(MIN_ALERT_MS, alertMs));
}

export function sanitizeDrop(message: unknown): ReportedDrop | null {
  if (!message || typeof message !== 'object') return null;

  const drop = message as Unchecked<ReportedDrop>;

  if (typeof drop.itemId !== 'number' || !Number.isInteger(drop.itemId)) return null;
  if (typeof drop.name !== 'string' || typeof drop.character !== 'string') return null;

  return {
    at: toNumberOrNull(drop.at) ?? Date.now(),
    character: toName(drop.character),
    itemId: drop.itemId,
    name: drop.name.slice(0, ITEM_NAME_LENGTH),
    count: toCount(drop.count),
    value: toNumberOrNull(drop.value),
    monster: toNameOrNull(drop.monster),
    color: toColorOrNull(drop.color),
    alertMs: toAlertMs(drop.alertMs),
  };
}
