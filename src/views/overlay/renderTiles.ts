import { LAYOUT } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { OverlayState, TileSize } from '../../shared/types';
import { getTileBounds } from '../../shared/utils';
import { getElement } from '../utils';

const { OVERVIEW_COLUMNS } = LAYOUT;

const grid = getElement('grid');

// Which corner the label goes to, see overlay.css.
function getPositionClasses(slotIndex: number): string {
  const column = slotIndex % OVERVIEW_COLUMNS === 0 ? 'left' : 'right';
  const row = slotIndex < OVERVIEW_COLUMNS ? 'top' : 'bottom';

  return `${column} ${row}`;
}

function createTile(slot: OverlayState['slots'][number], tileSize: TileSize): HTMLElement {
  const slotNumber = slot.index + 1;
  const { x, y, width, height } = getTileBounds(slot.index, tileSize);

  const label = createNode('div', {
    className: 'label',
    children: [createNode('b', { text: String(slotNumber) }), slot.title],
  });

  const tile = createNode('div', {
    className: `tile ${getPositionClasses(slot.index)}`,
    title: `Play slot ${slotNumber} (Ctrl+${slotNumber})`,
    children: [label],
  });

  Object.assign(tile.style, {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
  });

  tile.addEventListener('click', () => window.multiview.focusSlot(slot.index));

  return tile;
}

export function renderTiles({ slots, tile }: OverlayState): void {
  grid.replaceChildren(...slots.map((slot) => createTile(slot, tile)));
}
