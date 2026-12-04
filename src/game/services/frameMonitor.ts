import { FRAMES } from '../../config/game';
import { isCatchingUp } from '../utils';

let isStarted = false;
let lastFrameAt = 0;
let resumedAt = Number.NEGATIVE_INFINITY;

function onFrame(now: number): void {
  if (now - lastFrameAt > FRAMES.PAUSE_MS) resumedAt = now;

  lastFrameAt = now;
  requestAnimationFrame(onFrame);
}

/** Whether the page draws: a hidden or covered view gets no frames. */
export const frameMonitor = {
  start(): void {
    if (isStarted) return;

    isStarted = true;
    lastFrameAt = performance.now();
    requestAnimationFrame(onFrame);
  },

  /** No frames now, or only just again: the game is working off a backlog. */
  isCatchingUp(): boolean {
    return isCatchingUp({ now: performance.now(), lastFrameAt, resumedAt });
  },
};
