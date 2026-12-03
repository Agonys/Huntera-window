import { GRID_LAYOUTS } from '../../config/ui';
import type { AppSettings, GridLayout } from '../../shared/types';

function isGridLayout(value: unknown): value is GridLayout {
  return typeof value === 'string' && Object.hasOwn(GRID_LAYOUTS, value);
}

/** Valid settings from anything; what is missing or wrong comes from the fallback. */
export function sanitizeSettings(value: unknown, fallback: AppSettings): AppSettings {
  const { layout } = Object(value) as Record<string, unknown>;

  return {
    layout: isGridLayout(layout) ? layout : fallback.layout,
  };
}
