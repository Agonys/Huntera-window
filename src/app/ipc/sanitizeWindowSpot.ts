import { WINDOW_SPOTS } from '../../config/app';
import type { WindowSpot } from '../../shared/types';

function toShare(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;

  return Math.min(1, Math.max(0, value));
}

export function isWindowName(value: unknown): value is string {
  return typeof value === 'string' && WINDOW_SPOTS.NAME_PATTERN.test(value);
}

export function sanitizeWindowSpot(value: unknown): WindowSpot | null {
  const { x, y } = Object(value) as Record<string, unknown>;
  const left = toShare(x);
  const top = toShare(y);

  return left === null || top === null ? null : { x: left, y: top };
}
