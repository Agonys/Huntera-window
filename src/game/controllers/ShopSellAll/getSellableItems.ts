import type { GameItem, GameState } from '../../types';

export interface SellableItem {
  itemId: number;
  name: string;
  count: number;
  price: number;
}

function getShopPrices(gameState: GameState): Map<number, number> {
  const offers = gameState.shop?.()?.offers ?? [];

  return new Map(
    offers.flatMap(({ itemId, sellPrice }) =>
      sellPrice === null ? [] : [[itemId, sellPrice] as const],
    ),
  );
}

function isSellable({ sellLocked, bound, imbuements, tier }: GameItem): boolean {
  return !sellLocked && !bound && !imbuements && !tier;
}

/** Backpack items the shop buys, as in the game's own Sell tab. */
export function getSellableItems(gameState: GameState | null): SellableItem[] {
  if (!gameState) return [];

  const prices = getShopPrices(gameState);
  const sellable = new Map<number, SellableItem>();

  for (const item of gameState.inventory?.()?.slots ?? []) {
    const price = item ? prices.get(item.itemId) : undefined;

    if (!item || price === undefined || !isSellable(item)) continue;

    const { itemId, name, count } = item;
    const previousCount = sellable.get(itemId)?.count ?? 0;

    sellable.set(itemId, { itemId, name, count: previousCount + count, price });
  }

  return [...sellable.values()];
}

export function getTotalPrice(items: SellableItem[]): number {
  return items.reduce((sum, { count, price }) => sum + count * price, 0);
}
