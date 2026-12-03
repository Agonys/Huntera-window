const MAIN_BUTTON = 0;
const SCROLL_EDGE_PX = 12;
const SCROLL_STEP_PX = 8;
const DRAGGING_CLASS = 'dragging';
const SORTING_CLASS = 'sorting';

interface RuleDragOptions {
  event: PointerEvent;
  handle: HTMLElement;
  row: HTMLElement;
  list: HTMLElement;
  onDrop: () => void;
}

function findRowBelow(list: HTMLElement, row: HTMLElement, pointerY: number): Element | undefined {
  return [...list.children].find((candidate) => {
    const { top, height } = candidate.getBoundingClientRect();

    return candidate !== row && pointerY < top + height / 2;
  });
}

function moveRow(list: HTMLElement, row: HTMLElement, pointerY: number): void {
  const rowBelow = findRowBelow(list, row, pointerY);
  const isInPlace = rowBelow ? row.nextElementSibling === rowBelow : list.lastElementChild === row;

  if (!isInPlace) list.insertBefore(row, rowBelow ?? null);
}

function scrollAtEdges(list: HTMLElement, pointerY: number): void {
  const { top, bottom } = list.getBoundingClientRect();

  if (pointerY < top + SCROLL_EDGE_PX) list.scrollTop -= SCROLL_STEP_PX;
  else if (pointerY > bottom - SCROLL_EDGE_PX) list.scrollTop += SCROLL_STEP_PX;
}

/** Moves a rule's row with the pointer until it is released. */
export function startRuleDrag({ event, handle, row, list, onDrop }: RuleDragOptions): void {
  if (event.button !== MAIN_BUTTON) return;

  event.preventDefault();
  event.stopPropagation();

  try {
    handle.setPointerCapture(event.pointerId);
  } catch {
    // The pointer is already gone.
  }

  const drag = new AbortController();
  const listenerOptions = { signal: drag.signal };

  const handleMove = ({ clientY }: PointerEvent): void => {
    moveRow(list, row, clientY);
    scrollAtEdges(list, clientY);
  };

  const handleEnd = (): void => {
    drag.abort();
    row.classList.remove(DRAGGING_CLASS);
    list.classList.remove(SORTING_CLASS);
    onDrop();
  };

  row.classList.add(DRAGGING_CLASS);
  list.classList.add(SORTING_CLASS);

  handle.addEventListener('pointermove', handleMove, listenerOptions);
  handle.addEventListener('pointerup', handleEnd, listenerOptions);
  handle.addEventListener('pointercancel', handleEnd, listenerOptions);
}
