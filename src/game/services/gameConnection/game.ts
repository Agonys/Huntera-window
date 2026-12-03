import type { GameState, HunteraApi } from '../../types';

type ReadyListener = (gameState: GameState) => void;
type DrawItemIcon = (
  itemId: number,
  canvas: HTMLCanvasElement,
  count?: number,
  onMissing?: () => void,
) => (() => void) | undefined;

interface Game {
  /** null until the first server message after the game is found. */
  state: GameState | null;
  readyListeners: ReadyListener[];
  auctionPrice: (itemId: number) => number | undefined;
  drawItemIcon: DrawItemIcon;
  onReady: (listener: ReadyListener) => void;
}

export const api: HunteraApi = {};

export const game: Game = {
  state: null,
  readyListeners: [],
  auctionPrice: () => undefined,

  drawItemIcon: (_itemId, _canvas, _count, onMissing) => {
    onMissing?.();

    return undefined;
  },

  onReady(listener) {
    if (game.state) listener(game.state);
    else game.readyListeners.push(listener);
  },
};
