import type { WindowPosition } from '../types';
import { getClosest } from './getClosest';

const MAIN_BUTTON = 0;
const OPEN_GAME_WINDOWS_SELECTOR = 'section[class*="-window"]';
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

interface DragOptions {
  from: WindowPosition;
  moveTo: (position: WindowPosition) => void;
  onEnd: () => void;
}

/** Moves a window while its header is held; buttons in the header still click. */
export function dragWindow(event: PointerEvent, { from, moveTo, onEnd }: DragOptions): void {
  if (event.button !== MAIN_BUTTON || getClosest(event, 'button')) return;

  event.preventDefault();

  const { clientX: startX, clientY: startY } = event;
  const drag = new AbortController();
  const listenerOptions = { signal: drag.signal };

  const handleMove = ({ clientX, clientY }: PointerEvent): void => {
    moveTo({ left: from.left + clientX - startX, top: from.top + clientY - startY });
  };

  const handleEnd = (): void => {
    drag.abort();
    onEnd();
  };

  window.addEventListener('pointermove', handleMove, listenerOptions);
  window.addEventListener('pointerup', handleEnd, listenerOptions);
}
