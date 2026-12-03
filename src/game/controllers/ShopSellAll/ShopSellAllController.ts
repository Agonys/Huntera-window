import { TIMINGS } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import { BaseController } from '../../core';
import { addStyles, api, domObserver, game } from '../../services';
import { setDisabled, setHidden, setText } from '../../utils';
import { getSellableItems, getTotalPrice, type SellableItem } from './getSellableItems';
import { getShopSellAllStyles } from './ShopSellAll.styles';

const BUTTON_CLASS = 'tm-sell-all';
const TABS_SELECTOR = '.shop-window > nav.tabs';

// English and Portuguese.
const SELL_TAB_TITLE = /sell|vender/i;

function confirmSale(items: SellableItem[]): boolean {
  const summary = items.map(({ count, name }) => `${count}× ${name}`).join('\n');
  const price = getTotalPrice(items).toLocaleString();

  return confirm(`Sell ${items.length} item type(s) for ${price} gp?\n\n${summary}`);
}

/** A "Sell all" button on the City Shop's Sell tab, also `huntera.sellAll()`. */
export class ShopSellAllController extends BaseController {
  readonly name = 'shopSellAll';

  private isSelling = false;

  init(): void {
    api.sellAll = this.sellAll;

    addStyles(getShopSellAllStyles({ buttonClass: BUTTON_CLASS }));
    domObserver.onChangedFrame(this.update);
  }

  private readonly sellAll = async ({ confirmFirst = true } = {}): Promise<void> => {
    if (this.isSelling || !game.state?.shop?.()) return;

    const items = getSellableItems(game.state);

    if (!items.length) return;
    if (confirmFirst && !confirmSale(items)) return;

    this.isSelling = true;

    try {
      await this.sell(items);
    } finally {
      this.isSelling = false;
    }
  };

  private async sell(items: SellableItem[]): Promise<void> {
    const gameState = game.state;

    for (const { itemId, count } of items) {
      if (!gameState?.shop?.()) return;

      gameState.sellShopItem(itemId, count);
      await new Promise((resolve) => setTimeout(resolve, TIMINGS.SELL_INTERVAL_MS));
    }
  }

  private readonly update = (): void => {
    const tabs = document.querySelector(TABS_SELECTOR);

    if (!tabs) return;

    const button =
      tabs.querySelector<HTMLButtonElement>(`.${BUTTON_CLASS}`) ?? this.addButton(tabs);
    const isSellTab = this.isSellTabOpen(tabs);

    setHidden(button, !isSellTab);

    if (!isSellTab) return;

    const items = getSellableItems(game.state);
    const price = getTotalPrice(items).toLocaleString();

    setText(button, items.length ? `Sell all (${price} gp)` : 'Sell all');
    setDisabled(button, this.isSelling || !items.length);
  };

  private addButton(tabs: Element): HTMLButtonElement {
    const button = createNode('button', {
      className: BUTTON_CLASS,
      attributes: { type: 'button' },
    });

    button.addEventListener('click', (event) => {
      event.stopPropagation();
      void this.sellAll();
    });

    tabs.append(button);

    return button;
  }

  private isSellTabOpen(tabs: Element): boolean {
    return [...tabs.querySelectorAll('.tab.active')].some(({ textContent }) =>
      SELL_TAB_TITLE.test(textContent),
    );
  }
}
