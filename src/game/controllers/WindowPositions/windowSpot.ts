import type { WindowSpot } from '../../../shared/types';
import { setStyle } from '../../utils';

const SPOT_DIGITS = 4;

function toShare(offset: number, freeSpace: number): number {
  if (freeSpace <= 0) return 0;

  const share = Math.min(1, Math.max(0, offset / freeSpace));

  return Number(share.toFixed(SPOT_DIGITS));
}

/** @see docs/decisions/tweaks/window-positions.md */
export function readSpot(element: HTMLElement): WindowSpot {
  const { left, top, width, height } = element.getBoundingClientRect();

  return {
    x: toShare(left, innerWidth - width),
    y: toShare(top, innerHeight - height),
  };
}

/** The same styles the game's own dragging writes. */
export function placeWindow(element: HTMLElement, { x, y }: WindowSpot): void {
  setStyle(element, 'transform', 'none');
  setStyle(element, 'right', '');
  setStyle(element, 'bottom', '');

  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const scale = element.offsetWidth ? rect.width / element.offsetWidth : 1;
  // Measured, so it is right whatever box the window is placed in.
  const originLeft = rect.left - (parseFloat(style.left) || 0) * scale;
  const originTop = rect.top - (parseFloat(style.top) || 0) * scale;
  const left = x * Math.max(0, innerWidth - rect.width);
  const top = y * Math.max(0, innerHeight - rect.height);

  setStyle(element, 'left', `${Math.round((left - originLeft) / scale)}px`);
  setStyle(element, 'top', `${Math.round((top - originTop) / scale)}px`);
}
