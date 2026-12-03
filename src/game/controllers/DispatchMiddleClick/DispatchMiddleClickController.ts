import { BaseController } from '../../core';
import { game } from '../../services';
import type { DispatchRoute, GameItem, GameState } from '../../types';
import { getClosest, getItemForSlot, showToast, SLOT_SELECTOR } from '../../utils';

const MIDDLE_BUTTON = 1;

interface DispatchResult {
  text: string;
  isPositive: boolean;
}

/** Middle-clicking an inventory item switches its dispatch between Sell and Don't dispatch. */
export class DispatchMiddleClickController extends BaseController {
  readonly name = 'dispatchMiddleClick';

  init(): void {
    document.addEventListener('mousedown', this.preventAutoscroll, true);
    document.addEventListener('auxclick', this.handleClick, true);
  }

  private readonly preventAutoscroll = (event: MouseEvent): void => {
    if (event.button === MIDDLE_BUTTON && getClosest(event, SLOT_SELECTOR)) event.preventDefault();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (event.button !== MIDDLE_BUTTON) return;

    const slot = getClosest(event, SLOT_SELECTOR);

    if (!slot) return;

    event.preventDefault();
    event.stopPropagation();

    const result = this.toggleDispatch(slot);

    if (result) showToast({ x: event.clientX, y: event.clientY, ...result });
  };

  private toggleDispatch(slot: HTMLElement): DispatchResult | null {
    if (!game.state) return { text: 'Game not hooked yet', isPositive: false };

    const item = getItemForSlot(slot);

    if (!item) return null;

    const isSold = this.getRoute(game.state, item) === 'sell';

    if (isSold) {
      game.state.configureQuickSellItem(item.itemId, false);

      return { text: `${item.name}: don't dispatch`, isPositive: false };
    }

    if (!game.state.npcSellPrices?.().has(item.itemId)) {
      return { text: 'The shop does not buy this', isPositive: false };
    }

    game.state.configureQuickSellItem(item.itemId, true, 'sell');

    return { text: `${item.name}: sell`, isPositive: true };
  }

  private getRoute(gameState: GameState, { itemId }: GameItem): DispatchRoute | null {
    if (!gameState.quickSellItemIds().has(itemId)) return null;

    return gameState.dispatchRoutes().get(itemId) ?? 'sell';
  }
}
