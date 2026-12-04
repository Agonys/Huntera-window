import { FRAMES } from '../../config/game';

interface FrameTimes {
  now: number;
  lastFrameAt: number;
  /** The first frame after the last pause. */
  resumedAt: number;
}

/** @see docs/decisions/tweaks/floating-texts.md */
export function isCatchingUp({ now, lastFrameAt, resumedAt }: FrameTimes): boolean {
  return now - lastFrameAt > FRAMES.PAUSE_MS || now - resumedAt < FRAMES.CATCH_UP_MS;
}
