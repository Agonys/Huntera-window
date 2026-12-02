// Inventory helpers shared by controllers.
import { game } from './game.js';

/** Coin item id -> gp. The game lists no NPC price for them. */
export const COINS = { 3031: 1, 3035: 100, 3043: 10000 };

/** Inventory slot elements the game renders (backpack, satchel, equipment). */
export const SLOT_SELECTOR = '.slot[data-pack], .slot[data-satchel], .slot[data-equip]';

/** The inventory item shown in a slot element (same lookup as the game's context menu). */
export function itemForSlot(slotEl) {
  const inv = game.state?.inventory?.();
  if (!inv) return null;
  const d = slotEl.dataset;
  if (d.pack !== undefined) return inv.slots?.[Number(d.pack)] ?? null;
  if (d.satchel !== undefined) return inv.satchel?.[Number(d.satchel)] ?? null;
  if (d.equip) return inv.equipment?.[d.equip] ?? null;
  return null;
}

/**
 * Unit value of an item as the Hunt Analyzer counts it:
 *   1. "Own value" (custom) if you set one
 *   2. otherwise the mode chosen for the item: "Auction value" or "Npc value"
 *      (default npc). Auction falls back to NPC when the item has no auction price.
 * Returns undefined when there's no price at all.
 */
export function itemValue(itemId) {
  const gs = game.state;
  if (!gs) return undefined;
  const a = gs.analyzerValues?.().get(itemId);
  const npc = gs.npcSellPrices?.().get(itemId);
  if (a?.mode === 'custom' && typeof a.value === 'number') return a.value;
  if (a?.mode === 'auction') return game.auctionPrice(itemId) ?? npc;
  return npc;
}
