import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { LAYOUT } from '../../config/ui';
import { getTileBounds } from '../../shared/utils';
import { addAccountMenu } from './addAccountMenu';
import { createAccountButton } from './createAccountButton';
import { isDragging, makeSwappable } from './makeSwappable';
import { openAccountMenuOnClick } from './openAccountMenuOnClick';
import { getElement } from '../utils';

const grid = getElement('grid');
let latestState: OverlayState | null = null;

function renderLatest(): void {
  if (latestState) renderTiles(latestState);
}

// Which corner the label goes to, see overlay.css.
function getPositionClasses(slotIndex: number, columns: number): string {
  const column = slotIndex % columns === 0 ? 'left' : 'right';
  const row = slotIndex < columns ? 'top' : 'bottom';

  return `${column} ${row}`;
}

function createTile(slot: OverlayState['slots'][number], state: OverlayState): HTMLElement {
  const {
    grid: { columns },
    tile: tileSize,
  } = state;
  const slotNumber = slot.index + 1;
  const { x, y, width, height } = getTileBounds(slot.index, tileSize, columns);

  const label = createNode('div', {
    className: 'label',
    title: 'Change the account · drag to swap places',
    children: [
      createNode('b', { text: String(slotNumber) }),
      slot.title,
      createAccountButton(slot.index),
    ],
  });

  openAccountMenuOnClick(label, slot.index);

  const tile = createNode('div', {
    className: `tile ${getPositionClasses(slot.index, columns)}${slot.index === state.openingSlot ? ' loading' : ''}`,
    title: `Play slot ${slotNumber} (Ctrl+${slotNumber}) · drag to swap places`,
    children: [createNode('div', { className: 'spinner' }), label],
  });

  Object.assign(tile.style, {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
  });

  tile.addEventListener('click', () => window.multiview.focusSlot(slot.index));

  addAccountMenu(tile, slot.index);
  makeSwappable(tile, slot.index, renderLatest);

  return tile;
}

/** A strip without a width or height reaches the right or bottom edge. */
interface Strip {
  left: number;
  top: number;
  width?: number;
  height?: number;
}

const toPixels = (value: number | undefined): string => (value === undefined ? '' : `${value}px`);

function createGap({ left, top, width, height }: Strip): HTMLElement {
  const gap = createNode('div', { className: 'gap' });

  Object.assign(gap.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: toPixels(width),
    height: toPixels(height),
    right: width === undefined ? '0' : '',
    bottom: height === undefined ? '0' : '',
  });

  return gap;
}

/** Strips between and around the tiles, covering what isn't a tile. */
function createGaps({ grid: { columns, rows }, tile }: OverlayState): HTMLElement[] {
  const { TAB_BAR_HEIGHT_PX, TILE_GAP_PX } = LAYOUT;
  const step = { width: tile.width + TILE_GAP_PX, height: tile.height + TILE_GAP_PX };
  const tilesRight = columns * step.width - TILE_GAP_PX;
  const tilesBottom = TAB_BAR_HEIGHT_PX + rows * step.height - TILE_GAP_PX;
  const strips: Strip[] = [
    { left: tilesRight, top: 0 },
    { left: 0, top: tilesBottom },
  ];

  for (let column = 1; column < columns; column += 1) {
    const left = column * step.width - TILE_GAP_PX;

    strips.push({ left, top: 0, width: TILE_GAP_PX });
  }

  for (let row = 1; row < rows; row += 1) {
    const top = TAB_BAR_HEIGHT_PX + row * step.height - TILE_GAP_PX;

    strips.push({ left: 0, top, height: TILE_GAP_PX });
  }

  return strips.map(createGap);
}

export function renderTiles(state: OverlayState): void {
  latestState = state;

  // See docs/decisions/app/accounts-and-places.md
  if (isDragging()) return;

  grid.replaceChildren(...createGaps(state), ...state.slots.map((slot) => createTile(slot, state)));
}
