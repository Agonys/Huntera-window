import type { PriceRule } from './priceRules';

/** `window.huntera`, for the console. */
export interface HunteraApi {
  auctionPrice?: (itemId: number) => number | undefined;
  priceRules?: PriceRule[];
  testDropAlert?: () => void;
}
