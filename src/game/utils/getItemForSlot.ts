import { game } from '../services/gameConnection';
import type { GameItem } from '../types';

export const SLOT_SELECTOR = '.slot[data-pack], .slot[data-satchel], .slot[data-equip]';

/** The inventory item shown in a slot element (the game's own lookup). */
export function getItemForSlot(slot: HTMLElement): GameItem | null {
  const inventory = game.state?.inventory?.();

  if (!inventory) return null;

  const { pack, satchel, equip } = slot.dataset;

  if (pack !== undefined) return inventory.slots?.[Number(pack)] ?? null;
  if (satchel !== undefined) return inventory.satchel?.[Number(satchel)] ?? null;
  if (equip) return inventory.equipment?.[equip] ?? null;

  return null;
}
