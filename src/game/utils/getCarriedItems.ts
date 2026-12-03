import type { GameItem, GameState } from '../types';

function isItem(item: GameItem | null): item is GameItem {
  return item !== null && item !== undefined;
}

/** Everything in the backpack, satchel and equipment. */
export function getCarriedItems(gameState: GameState | null): GameItem[] {
  const inventory = gameState?.inventory?.();

  if (!inventory) return [];

  const { slots = [], satchel = [], equipment = {} } = inventory;

  return [...slots, ...satchel, ...Object.values(equipment)].filter(isItem);
}
