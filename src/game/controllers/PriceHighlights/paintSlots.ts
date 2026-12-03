import { findPriceRule, game } from '../../services';
import type { PriceRule } from '../../types';
import { getItemForSlot, getItemValue, SLOT_SELECTOR } from '../../utils';

export const INVENTORY_SELECTOR = 'section.inventory-window';
export const MARK_ATTRIBUTE = 'data-tm-price';

const COLOR_PROPERTY = '--tm-price-color';

const INVENTORY_SLOT_SELECTOR = SLOT_SELECTOR.split(', ')
  .map((selector) => `${INVENTORY_SELECTOR} ${selector}`)
  .join(', ');

export type RuleCounts = Map<PriceRule, number>;

function findSlotRule(slot: HTMLElement): PriceRule | null {
  const item = getItemForSlot(slot);

  return item ? findPriceRule(getItemValue(item.itemId)) : null;
}

/** @see docs/decisions/tweaks/guarded-dom-writes.md */
function markSlot(slot: HTMLElement, color: string): void {
  if (!slot.hasAttribute(MARK_ATTRIBUTE)) slot.setAttribute(MARK_ATTRIBUTE, '');

  if (slot.style.getPropertyValue(COLOR_PROPERTY) !== color) {
    slot.style.setProperty(COLOR_PROPERTY, color);
  }
}

function unmarkSlot(slot: HTMLElement): void {
  if (!slot.hasAttribute(MARK_ATTRIBUTE)) return;

  slot.removeAttribute(MARK_ATTRIBUTE);
  slot.style.removeProperty(COLOR_PROPERTY);
}

/** Colours the inventory slots; returns how many each rule matched. */
export function paintSlots(): RuleCounts | null {
  if (!game.state) return null;

  const counts: RuleCounts = new Map();

  for (const slot of document.querySelectorAll<HTMLElement>(INVENTORY_SLOT_SELECTOR)) {
    const rule = findSlotRule(slot);

    if (!rule) {
      unmarkSlot(slot);
      continue;
    }

    counts.set(rule, (counts.get(rule) ?? 0) + 1);
    markSlot(slot, rule.color);
  }

  return counts;
}
