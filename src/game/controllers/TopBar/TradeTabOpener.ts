import { TIMINGS } from '../../../config/game';

export type TradeTab = 'npc' | 'auction';

const WINDOW_SELECTOR = 'section.trade-window';
const ACTIVE_CLASS = 'active';

/** Switches the trade window to a tab, once the game has opened it. */
export class TradeTabOpener {
  private pendingTab: TradeTab | null = null;
  private pendingUntil = 0;

  isWindowOpen(): boolean {
    return this.findOpenWindow() !== null;
  }

  openWhenReady(tab: TradeTab): void {
    this.pendingTab = tab;
    this.pendingUntil = Date.now() + TIMINGS.TRADE_TAB_WAIT_MS;
  }

  handleChange(): void {
    if (!this.pendingTab) return;

    if (Date.now() > this.pendingUntil) {
      this.pendingTab = null;
      return;
    }

    if (!this.isWindowOpen()) return;

    const tab = this.pendingTab;

    this.pendingTab = null;
    this.switchTo(tab);
  }

  switchTo(tab: TradeTab): void {
    const tabButton = this.findOpenWindow()?.querySelector<HTMLElement>(
      `.trade-tab[data-tab="${tab}"]`,
    );

    if (tabButton && !tabButton.classList.contains(ACTIVE_CLASS)) tabButton.click();
  }

  private findOpenWindow(): HTMLElement | null {
    const tradeWindow = document.querySelector<HTMLElement>(WINDOW_SELECTOR);

    return tradeWindow && !tradeWindow.hidden ? tradeWindow : null;
  }
}
