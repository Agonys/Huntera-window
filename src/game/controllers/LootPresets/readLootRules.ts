import type { LootRule } from '../../../shared/types';
import { COIN_VALUES } from '../../data';
import type { GameState, Hunt, LootConfigEntry } from '../../types';

/**
 * The loot list's rules for one hunt, the way the game's own Export reads them.
 * Coins are left out there too: they are always picked up.
 */
export function readLootRules(hunt: Hunt, gameState: GameState): LootRule[] {
  const notPickedUp = gameState.autoLootDisabledItemIds?.() ?? new Set<number>();
  const dispatched = gameState.quickSellItemIds();
  const routes = gameState.dispatchRoutes();
  const seen = new Set<number>();

  return (hunt.loot ?? []).flatMap(({ itemId, name }) => {
    if (itemId in COIN_VALUES || seen.has(itemId)) return [];

    seen.add(itemId);

    return [
      {
        itemId,
        name,
        autoLoot: !notPickedUp.has(itemId),
        destination: dispatched.has(itemId) ? (routes.get(itemId) ?? 'sell') : null,
      },
    ];
  });
}

export function toLootConfig(rules: LootRule[]): LootConfigEntry[] {
  return rules.map(({ itemId, autoLoot, destination }) => ({ itemId, autoLoot, destination }));
}
