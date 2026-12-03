import { TAB_BAR_ALERTS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { DropAlert } from '../../shared/types';
import { formatGold } from '../../shared/utils';
import { getElement } from '../utils';

const DEFAULT_COLOR = 'var(--gold)';

/** Valuable drops of any character, one at a time, in the middle of the tab bar. */
export class AlertTicker {
  private readonly ticker = getElement('ticker');
  private readonly waitingAlerts: DropAlert[] = [];
  private isAlertVisible = false;

  add(alert: DropAlert): void {
    this.waitingAlerts.push(alert);

    if (this.waitingAlerts.length > TAB_BAR_ALERTS.MAX_WAITING) this.waitingAlerts.shift();
    if (!this.isAlertVisible) this.showNext();
  }

  private showNext(): void {
    const currentAlert = this.waitingAlerts.shift();

    this.isAlertVisible = !!currentAlert;
    this.ticker.hidden = !currentAlert;
    if (!currentAlert) return;

    this.render(currentAlert);

    setTimeout(() => this.showNext(), this.getDuration(currentAlert));
  }

  private render({ color, count, name, value, character }: DropAlert): void {
    const itemText = count > 1 ? `${name} ×${count}` : name;
    const totalValue = (value ?? 0) * count;

    this.ticker.style.setProperty('--price', color ?? DEFAULT_COLOR);

    this.ticker.replaceChildren(
      createNode('b', { text: itemText }),
      ' - ',
      formatGold(totalValue),
      ' - ',
      character,
    );
  }

  private getDuration({ durationMs }: DropAlert): number {
    if (!this.waitingAlerts.length) return durationMs;

    return Math.min(TAB_BAR_ALERTS.QUEUED_DURATION_MS, durationMs);
  }
}
