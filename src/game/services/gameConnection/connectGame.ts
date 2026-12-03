import { GAME_CONNECTION } from '../../../config/game';
import type { GameState } from '../../types';
import { logger } from '../logger';
import { findAuctionPrice } from './findAuctionPrice';
import { findItemIcon } from './findItemIcon';
import { api, game } from './game';
import { hookGameState } from './hookGameState';

let hasSearchedGameCode = false;

function searchGameCode(): void {
  if (hasSearchedGameCode) return;

  hasSearchedGameCode = true;

  void findAuctionPrice();
  void findItemIcon();
}

function exposeApi(gameState: GameState): void {
  const { socket } = gameState;

  Object.assign(api, {
    gameState,
    socketService: socket,
    send: (message: unknown) => socket.send(message),
    onMessage: (listener: Parameters<typeof socket.messages$.subscribe>[0]) => {
      const subscription = socket.messages$.subscribe(listener);

      return () => subscription.unsubscribe();
    },
  });

  Object.defineProperty(api, 'ws', {
    configurable: true,
    enumerable: true,
    get: () => socket.socket ?? null,
  });
}

function notifyReady(gameState: GameState): void {
  for (const listener of game.readyListeners.splice(0)) {
    try {
      listener(gameState);
    } catch (error) {
      logger.warn('ready listener failed', error);
    }
  }
}

function handleInstance(gameState: GameState): void {
  if (game.state === gameState) return;

  game.state = gameState;

  searchGameCode();
  exposeApi(gameState);
  notifyReady(gameState);
}

async function tryConnect(attempt: number): Promise<void> {
  const isHooked = await hookGameState(handleInstance);

  if (isHooked) return;

  if (attempt >= GAME_CONNECTION.MAX_ATTEMPTS) {
    logger.warn('GameState class not found; game-state features are disabled');
    return;
  }

  setTimeout(() => void tryConnect(attempt + 1), GAME_CONNECTION.RETRY_MS);
}

export function connectGame(): void {
  window.huntera = api;

  void tryConnect(0);
}
