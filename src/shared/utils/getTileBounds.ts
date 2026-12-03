import { LAYOUT } from '../../config/ui';
import type { TileSize } from '../types';

const { TAB_BAR_HEIGHT_PX, TILE_GAP_PX } = LAYOUT;

interface TileBounds extends TileSize {
  x: number;
  y: number;
}

export function getTileBounds(slotIndex: number, tile: TileSize, columns: number): TileBounds {
  const column = slotIndex % columns;
  const row = Math.floor(slotIndex / columns);

  return {
    x: column * (tile.width + TILE_GAP_PX),
    y: TAB_BAR_HEIGHT_PX + row * (tile.height + TILE_GAP_PX),
    width: tile.width,
    height: tile.height,
  };
}
