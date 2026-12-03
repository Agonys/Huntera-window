import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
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
    className: `tile ${getPositionClasses(slot.index, columns)}`,
    title: `Play slot ${slotNumber} (Ctrl+${slotNumber}) · drag to swap places`,
    children: [label],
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

export function renderTiles(state: OverlayState): void {
  latestState = state;

  // See docs/decisions/app/accounts-and-places.md
  if (isDragging()) return;

  grid.replaceChildren(...state.slots.map((slot) => createTile(slot, state)));
}
