import { TIMINGS } from '../../../config/game';
import { BaseController } from '../../core';
import {
  addStyles,
  api,
  domObserver,
  game,
  onPricesChanged,
  priceState,
  savePriceState,
} from '../../services';
import { createHeaderButton, setAttribute } from '../../utils';
import { INVENTORY_SELECTOR, MARK_ATTRIBUTE, paintSlots } from './paintSlots';
import { getPriceHighlightsStyles } from './PriceHighlights.styles';
import { PriceWindow, WINDOW_CLASS } from './PriceWindow';

const OPEN_BUTTON_CLASS = 'tm-price-open';

/** Colours inventory slots by item value, with a window to edit the rules. */
export class PriceHighlightsController extends BaseController {
  readonly name = 'priceHighlights';

  private priceWindow: PriceWindow | null = null;

  init(): void {
    api.priceRules = priceState.rules;

    addStyles(
      getPriceHighlightsStyles({
        inventorySelector: INVENTORY_SELECTOR,
        markAttribute: MARK_ATTRIBUTE,
        openButtonClass: OPEN_BUTTON_CLASS,
        windowClass: WINDOW_CLASS,
      }),
    );

    this.addOpenButton();

    if (priceState.open) this.setOpen(true);

    onPricesChanged(() => {
      this.paint();
      this.priceWindow?.renderAlertSettings();
    });

    domObserver.onChangedFrame(() => {
      this.addOpenButton();
      this.paint();
    });

    game.onReady(() => this.paint());

    // Values also change without a DOM change.
    setInterval(() => this.paint(), TIMINGS.PRICE_REPAINT_MS);
  }

  private paint(): void {
    const counts = paintSlots();

    if (counts) this.priceWindow?.renderCounts(counts);
  }

  private addOpenButton(): void {
    const header = document.querySelector(`${INVENTORY_SELECTOR} > header`);

    if (!header || header.querySelector(`.${OPEN_BUTTON_CLASS}`)) return;

    const button = createHeaderButton({
      className: OPEN_BUTTON_CLASS,
      text: '◈',
      onClick: () => this.setOpen(!priceState.open),
    });

    button.title = 'Price highlights';
    button.setAttribute('aria-label', 'Price highlights');

    header.insertBefore(button, header.querySelector('#inventory-close'));
    this.renderOpenButtons();
  }

  private setOpen(isOpen: boolean): void {
    priceState.open = isOpen;
    savePriceState();

    this.getWindow().setOpen(isOpen);
    this.renderOpenButtons();
  }

  private getWindow(): PriceWindow {
    if (this.priceWindow) return this.priceWindow;

    this.priceWindow = new PriceWindow({
      repaint: () => this.paint(),
      onClose: () => this.setOpen(false),
    });

    this.priceWindow.renderRules();

    return this.priceWindow;
  }

  private renderOpenButtons(): void {
    for (const button of document.querySelectorAll(`.${OPEN_BUTTON_CLASS}`)) {
      setAttribute(button, 'aria-pressed', String(priceState.open));
    }
  }
}
