import type { GameMessage } from './gameMessages';
import type { GameSocket, GameState } from './gameState';
import type { PriceRule } from './priceRules';

/** `window.huntera`, for the console. */
export interface HunteraApi {
  gameState?: GameState;
  socketService?: GameSocket;
  ws?: WebSocket | null;
  send?: (message: unknown) => void;
  onMessage?: (listener: (message: GameMessage | undefined) => void) => () => void;
  auctionPrice?: (itemId: number) => number | undefined;
  priceRules?: PriceRule[];
  testDropAlert?: () => void;
}
