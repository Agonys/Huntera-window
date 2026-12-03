import { game } from '../services/gameConnection';

/** Unit value as the Hunt Analyzer counts it; undefined when the item has no price. */
export function getItemValue(itemId: number): number | undefined {
  const analyzerValue = game.state?.analyzerValues?.().get(itemId);
  const npcPrice = game.state?.npcSellPrices?.().get(itemId);

  if (analyzerValue?.mode === 'custom' && typeof analyzerValue.value === 'number') {
    return analyzerValue.value;
  }

  if (analyzerValue?.mode === 'auction') return game.auctionPrice(itemId) ?? npcPrice;

  return npcPrice;
}
