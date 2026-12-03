import { GRID_LAYOUTS } from '../../config/ui';
import type { GridLayout } from '../../shared/types';

export function getSlotCount(layout: GridLayout): number {
  const { columns, rows } = GRID_LAYOUTS[layout];

  return columns * rows;
}
