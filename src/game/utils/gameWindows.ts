import { WINDOW_SNAP } from '../../config/game';
import type { WindowPosition } from '../types';
import { getClosest } from './getClosest';

const MAIN_BUTTON = 0;
const OPEN_GAME_WINDOWS_SELECTOR = 'section[class*="-window"]';
/** The map: the game's windows snap to its edges. */
const MAP_SELECTOR = '.viewport-host canvas';
const MIN_VISIBLE_WIDTH_PX = 80;
const MIN_VISIBLE_HEIGHT_PX = 30;

function getZIndex(zIndex: string): number {
  return parseInt(zIndex, 10) || 0;
}

/** Puts a window of ours above the game's open windows. */
export function bringToFront(element: HTMLElement): void {
  const gameWindows = document.querySelectorAll<HTMLElement>(OPEN_GAME_WINDOWS_SELECTOR);

  const openWindows = [...gameWindows].filter(
    (gameWindow) => gameWindow !== element && !gameWindow.hidden && gameWindow.offsetParent,
  );

  const topZIndex = openWindows.reduce(
    (highest, gameWindow) => Math.max(highest, getZIndex(getComputedStyle(gameWindow).zIndex)),
    0,
  );

  if (getZIndex(element.style.zIndex) <= topZIndex) {
    element.style.zIndex = String(topZIndex + 1);
  }
}

/** The closest position that leaves enough of the window on screen to grab it. */
export function keepOnScreen(
  element: HTMLElement,
  { left, top }: WindowPosition,
): WindowPosition | null {
  const { width } = element.getBoundingClientRect();

  if (!width) return null;

  const maxLeft = innerWidth - Math.min(width, MIN_VISIBLE_WIDTH_PX);
  const maxTop = innerHeight - MIN_VISIBLE_HEIGHT_PX;

  return {
    left: Math.min(Math.max(0, left), maxLeft),
    top: Math.min(Math.max(0, top), maxTop),
  };
}

interface SnapTarget {
  rect: DOMRect;
  gapPx: number;
}

function isShown(element: HTMLElement): boolean {
  return !element.hidden && element.offsetParent !== null;
}

/** The map, below the game's top bar; the whole page if the game has no map there. */
export function getMapRect(): DOMRect {
  const map = document.querySelector(MAP_SELECTOR);

  return map?.getBoundingClientRect() ?? new DOMRect(0, 0, innerWidth, innerHeight);
}

function getSnapTargets(element: HTMLElement): SnapTarget[] {
  const targets: SnapTarget[] = [{ rect: getMapRect(), gapPx: 0 }];

  for (const other of document.querySelectorAll<HTMLElement>(OPEN_GAME_WINDOWS_SELECTOR)) {
    if (other === element || !isShown(other)) continue;

    targets.push({ rect: other.getBoundingClientRect(), gapPx: WINDOW_SNAP.GAP_PX });
  }

  return targets;
}

/** Lines one edge up with the nearest edge of a target, or sets it beside the target. */
function snapEdge(
  value: number,
  sizePx: number,
  targets: SnapTarget[],
  getStart: (rect: DOMRect) => number,
  getEnd: (rect: DOMRect) => number,
): number {
  let snapped = value;
  let closestDistance: number = WINDOW_SNAP.DISTANCE_PX;

  for (const { rect, gapPx } of targets) {
    const start = getStart(rect);
    const end = getEnd(rect);
    const candidates = [start, end + gapPx, start - gapPx - sizePx, end - sizePx];

    for (const candidate of candidates) {
      const distance = Math.abs(value - candidate);

      if (distance >= closestDistance) continue;

      closestDistance = distance;
      snapped = candidate;
    }
  }

  return snapped;
}

/**
 * Where a dragged window lands: edges within a few pixels of the map's edges or of another
 * window snap to them, like the game's own windows.
 * @see docs/decisions/tweaks/window-snapping.md
 */
function snapPosition(element: HTMLElement, { left, top }: WindowPosition): WindowPosition {
  const { width, height } = element.getBoundingClientRect();
  const targets = getSnapTargets(element);

  return {
    left: snapEdge(
      left,
      width,
      targets,
      (rect) => rect.left,
      (rect) => rect.right,
    ),
    top: snapEdge(
      top,
      height,
      targets,
      (rect) => rect.top,
      (rect) => rect.bottom,
    ),
  };
}

interface DragOptions {
  element: HTMLElement;
  from: WindowPosition;
  moveTo: (position: WindowPosition) => void;
  onEnd: () => void;
}

/** Moves a window while its header is held; buttons in the header still click. */
export function dragWindow(
  event: PointerEvent,
  { element, from, moveTo, onEnd }: DragOptions,
): void {
  if (event.button !== MAIN_BUTTON || getClosest(event, 'button')) return;

  event.preventDefault();

  const { clientX: startX, clientY: startY } = event;
  const drag = new AbortController();
  const listenerOptions = { signal: drag.signal };

  const handleMove = ({ clientX, clientY }: PointerEvent): void => {
    const position = { left: from.left + clientX - startX, top: from.top + clientY - startY };

    moveTo(snapPosition(element, position));
  };

  const handleEnd = (): void => {
    drag.abort();
    onEnd();
  };

  window.addEventListener('pointermove', handleMove, listenerOptions);
  window.addEventListener('pointerup', handleEnd, listenerOptions);
}
