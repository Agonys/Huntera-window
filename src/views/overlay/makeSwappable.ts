const DRAGGED_CLASS = 'dragged';
const TARGET_CLASS = 'drop-target';

let draggedPlace: number | null = null;

export function isDragging(): boolean {
  return draggedPlace !== null;
}

/** @see docs/decisions/app/accounts-and-places.md */
export function makeSwappable(tile: HTMLElement, place: number, onDragEnd: () => void): void {
  tile.draggable = true;

  tile.addEventListener('dragstart', ({ dataTransfer }) => {
    const label = tile.querySelector('.label');

    draggedPlace = place;
    tile.classList.add(DRAGGED_CLASS);

    if (!dataTransfer) return;

    dataTransfer.effectAllowed = 'move';
    dataTransfer.setData('text/plain', String(place));
    if (label) dataTransfer.setDragImage(label, 0, 0);
  });

  tile.addEventListener('dragover', (event) => {
    if (draggedPlace === null || draggedPlace === place) return;

    event.preventDefault();
    tile.classList.add(TARGET_CLASS);
  });

  tile.addEventListener('dragleave', () => tile.classList.remove(TARGET_CLASS));

  tile.addEventListener('drop', (event) => {
    event.preventDefault();

    if (draggedPlace !== null) window.multiview.swapPlaces(draggedPlace, place);
  });

  tile.addEventListener('dragend', () => {
    draggedPlace = null;
    onDragEnd();
  });
}
