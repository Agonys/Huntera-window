// Middle-click an inventory item: toggle "Dispatch destination" Sell <-> Don't dispatch.
// Uses the same GameState call as the item context menu (configureQuickSellItem).
import { toast } from '../core/dom.js';
import { game } from '../core/game.js';
import { SLOT_SELECTOR, itemForSlot } from '../core/inventory.js';

export function dispatchMiddleClick() {
  // Stop the browser's middle-button autoscroll over item slots.
  document.addEventListener('mousedown', (e) => {
    if (e.button === 1 && e.target.closest?.(SLOT_SELECTOR)) e.preventDefault();
  }, true);

  document.addEventListener('auxclick', (e) => {
    if (e.button !== 1) return;
    const slot = e.target.closest?.(SLOT_SELECTOR);
    if (!slot) return;
    e.preventDefault();
    e.stopPropagation();

    const gs = game.state;
    if (!gs) { toast(e.clientX, e.clientY, 'Game not hooked yet', false); return; }
    const item = itemForSlot(slot);
    if (!item) return;

    const id = item.itemId;
    const marked = gs.quickSellItemIds().has(id);
    const route = marked ? (gs.dispatchRoutes().get(id) ?? 'sell') : null;

    if (route === 'sell') {
      gs.configureQuickSellItem(id, false);
      toast(e.clientX, e.clientY, `${item.name}: don't dispatch`, false);
    } else if (!gs.npcSellPrices().has(id)) {
      toast(e.clientX, e.clientY, 'The shop does not buy this', false);
    } else {
      gs.configureQuickSellItem(id, true, 'sell');
      toast(e.clientX, e.clientY, `${item.name}: sell`, true);
    }
  }, true);
}
