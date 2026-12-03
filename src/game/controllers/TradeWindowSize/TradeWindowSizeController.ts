import { BaseController } from '../../core';
import { addStyles } from '../../services';
import { getTradeWindowSizeStyles } from './TradeWindowSize.styles';

/** Makes the trade window (Store / Npc / Valuables / Auction / RMT) bigger. */
export class TradeWindowSizeController extends BaseController {
  readonly name = 'tradeWindowSize';

  init(): void {
    addStyles(getTradeWindowSizeStyles());
  }
}
