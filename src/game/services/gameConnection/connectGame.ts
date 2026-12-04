import { GAME_CONNECTION } from '../../../config/game';
import type { GameState } from '../../types';
import { logger } from '../logger';
import { findAuctionPrice } from './findAuctionPrice';
import { findItemIcon } from './findItemIcon';
import { api, game } from './game';
import { hookGameScene } from './hookGameScene';
import { hookGameState } from './hookGameState';

let hasSearchedGameCode = false;

function searchGameCode(): void {
  if (hasSearchedGameCode) return;

  hasSearchedGameCode = true;

  void findAuctionPrice();
  void findItemIcon();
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
  hookGameScene();
}
