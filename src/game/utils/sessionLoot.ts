import { COIN_VALUES } from '../data';
import type { GameItem, GameState } from '../types';
import { getItemValue } from './getItemValue';

function sumLoot(gameState: GameState, getUnitValue: (item: GameItem) => number): number {
  const items = gameState.loot?.() ?? [];

  return items.reduce((sum, item) => sum + (item ? getUnitValue(item) * item.count : 0), 0);
}

/** Gold in the Session Loot window. */
export function getSessionLootCoins(gameState: GameState): number {
  return sumLoot(gameState, ({ itemId }) => COIN_VALUES[itemId] ?? 0);
}

/** Worth of everything but coins in the Session Loot window. */
export function getSessionLootWorth(gameState: GameState): number {
  return sumLoot(gameState, ({ itemId }) =>
    COIN_VALUES[itemId] ? 0 : (getItemValue(itemId) ?? 0),
  );
}
