import { WINDOW_SPOTS } from '../../config/app';
import type { AxisSpot, WindowSpot } from '../../shared/types';

const EDGES = new Set(['start', 'end']);

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function sanitizeAxis(value: unknown): AxisSpot | null {
  if (isFiniteNumber(value)) return Math.min(1, Math.max(0, value));

  const { edge, offsetPx } = Object(value) as Record<string, unknown>;

  if (typeof edge !== 'string' || !EDGES.has(edge) || !isFiniteNumber(offsetPx)) return null;

  const limit = WINDOW_SPOTS.MAX_OFFSET_PX;

  return {
    edge: edge as 'start' | 'end',
    offsetPx: Math.round(Math.min(limit, Math.max(-limit, offsetPx))),
  };
}

export function isWindowName(value: unknown): value is string {
  return typeof value === 'string' && WINDOW_SPOTS.NAME_PATTERN.test(value);
}

export function sanitizeWindowSpot(value: unknown): WindowSpot | null {
  const { x, y } = Object(value) as Record<string, unknown>;
  const left = sanitizeAxis(x);
  const top = sanitizeAxis(y);

  return left === null || top === null ? null : { x: left, y: top };
}
