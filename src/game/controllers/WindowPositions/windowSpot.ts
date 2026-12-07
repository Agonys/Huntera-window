import type { AxisSpot, EdgeOffset, WindowSpot } from '../../../shared/types';
import { getMapRect, setStyle } from '../../utils';

interface Span {
  start: number;
  end: number;
}

/** The nearer edge of the map, and how far the window is from it. */
export function readAxis(box: Span, map: Span): EdgeOffset {
  const fromStart = box.start - map.start;
  const fromEnd = map.end - box.end;

  return fromStart <= fromEnd
    ? { edge: 'start', offsetPx: Math.round(fromStart) }
    : { edge: 'end', offsetPx: Math.round(fromEnd) };
}

/** Where the window's start edge goes, kept on the page. */
export function placeAxis(spot: AxisSpot, sizePx: number, map: Span, pageSizePx: number): number {
  const freeSpacePx = Math.max(0, pageSizePx - sizePx);

  // A spot saved before 1.10.0: a share of the free space.
  if (typeof spot === 'number') return spot * freeSpacePx;

  const start =
    spot.edge === 'start' ? map.start + spot.offsetPx : map.end - spot.offsetPx - sizePx;

  return Math.min(freeSpacePx, Math.max(0, start));
}

/** @see docs/decisions/tweaks/window-positions.md */
export function readSpot(element: HTMLElement): WindowSpot {
  const rect = element.getBoundingClientRect();
  const map = getMapRect();

  return {
    x: readAxis({ start: rect.left, end: rect.right }, { start: map.left, end: map.right }),
    y: readAxis({ start: rect.top, end: rect.bottom }, { start: map.top, end: map.bottom }),
  };
}

/** The same styles the game's own dragging writes. */
export function placeWindow(element: HTMLElement, spot: WindowSpot): void {
  setStyle(element, 'transform', 'none');
  setStyle(element, 'right', '');
  setStyle(element, 'bottom', '');

  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const scale = element.offsetWidth ? rect.width / element.offsetWidth : 1;
  // Measured, so it is right whatever box the window is placed in.
  const originLeft = rect.left - (parseFloat(style.left) || 0) * scale;
  const originTop = rect.top - (parseFloat(style.top) || 0) * scale;
  const map = getMapRect();
  const left = placeAxis(spot.x, rect.width, { start: map.left, end: map.right }, innerWidth);
  const top = placeAxis(spot.y, rect.height, { start: map.top, end: map.bottom }, innerHeight);

  setStyle(element, 'left', `${Math.round((left - originLeft) / scale)}px`);
  setStyle(element, 'top', `${Math.round((top - originTop) / scale)}px`);
}
