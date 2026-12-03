import { LAYOUT } from '../../config/ui';
import type { Grid, TileSize } from '../../shared/types';

const { TAB_BAR_HEIGHT_PX, TILE_GAP_PX } = LAYOUT;

export function getTileSize(
  appWidth: number,
  appHeight: number,
  { columns, rows }: Grid,
): TileSize {
  const gapsWidth = TILE_GAP_PX * (columns - 1);
  const gapsHeight = TILE_GAP_PX * (rows - 1);

  return {
    width: Math.floor((appWidth - gapsWidth) / columns),
    height: Math.floor((appHeight - TAB_BAR_HEIGHT_PX - gapsHeight) / rows),
  };
}
