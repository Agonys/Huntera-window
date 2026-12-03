import { LAYOUT } from '../../config/ui';
import type { TileSize } from '../../shared/types';

const { TAB_BAR_HEIGHT_PX, TILE_GAP_PX, OVERVIEW_COLUMNS, OVERVIEW_ROWS } = LAYOUT;

export function getTileSize(appWidth: number, appHeight: number): TileSize {
  const gapsWidth = TILE_GAP_PX * (OVERVIEW_COLUMNS - 1);
  const gapsHeight = TILE_GAP_PX * (OVERVIEW_ROWS - 1);

  return {
    width: Math.floor((appWidth - gapsWidth) / OVERVIEW_COLUMNS),
    height: Math.floor((appHeight - TAB_BAR_HEIGHT_PX - gapsHeight) / OVERVIEW_ROWS),
  };
}
