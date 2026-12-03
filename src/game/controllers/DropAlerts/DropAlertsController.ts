import { DROP_ALERTS } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import { BaseController } from '../../core';
import { GOLD_COIN_ID } from '../../data';
import {
  addStyles,
  api,
  findPriceRule,
  game,
  getAlertThreshold,
  lootDrops,
  priceState,
  type DropPlace,
} from '../../services';
import type { GameItem } from '../../types';
import { getCarriedItems, getItemValue } from '../../utils';
import { type AlertItem, createAlertCard } from './createAlertCard';
import { getDropAlertsStyles } from './DropAlerts.styles';

const STACK_CLASS = 'tm-drop-stack';
const DEFAULT_HEADER_BOTTOM_PX = 56;
const HEADER_GAP_PX = 8;

const SAMPLE_ITEM: AlertItem = {
  itemId: GOLD_COIN_ID,
  name: 'gold coin',
  count: 1,
  value: 1,
  place: 'looted',
};

function getStackTop(): number {
  const header = document.querySelector('#nav-store')?.closest('header');
  const bottom = header?.getBoundingClientRect().bottom ?? 0;
  const headerBottom = bottom > 0 ? bottom : DEFAULT_HEADER_BOTTOM_PX;

  return Math.round(headerBottom + HEADER_GAP_PX);
}

/** A banner at the top of the screen when a hunt drops something valuable. */
export class DropAlertsController extends BaseController {
  readonly name = 'dropAlerts';

  private stack: HTMLElement | null = null;

  init(): void {
    addStyles(
      getDropAlertsStyles({
        stackClass: STACK_CLASS,
        defaultColor: DROP_ALERTS.DEFAULT_COLOR,
        exitMs: DROP_ALERTS.EXIT_MS,
      }),
    );

    lootDrops.onDrop(this.handleDrop);
    api.testDropAlert = this.showTest;
  }

  private readonly handleDrop = (item: GameItem, count: number, place: DropPlace): void => {
    if (!priceState.alert.enabled) return;

    const { itemId, name } = item;
    const value = getItemValue(itemId);
    const minimumValue = Math.max(DROP_ALERTS.MIN_VALUE, getAlertThreshold());

    if (typeof value !== 'number' || value < minimumValue) return;

    this.show({ itemId, name, count, value, place });
  };

  private readonly showTest = (): void => {
    this.show({ ...(this.findMostValuableItem() ?? SAMPLE_ITEM), isTest: true });
  };

  private findMostValuableItem(): AlertItem | null {
    let mostValuable: AlertItem | null = null;

    for (const { itemId, name } of getCarriedItems(game.state)) {
      const value = getItemValue(itemId);

      if (typeof value !== 'number') continue;
      if (mostValuable && value <= mostValuable.value) continue;

      mostValuable = { itemId, name, count: 1, value, place: 'looted' };
    }

    return mostValuable;
  }

  private show(item: AlertItem): void {
    const stack = this.getStack();
    const { element, dismissButton, lifetimeBar, stopIcon } = createAlertCard(item);
    const color = findPriceRule(item.value)?.color ?? DROP_ALERTS.DEFAULT_COLOR;

    element.style.setProperty('--accent', color);
    element.style.setProperty('--tm-drop-duration', `${priceState.alert.durationMs}ms`);

    const close = (): void => {
      if (element.classList.contains('departing')) return;

      element.classList.add('departing');

      setTimeout(() => {
        stopIcon?.();
        element.remove();
      }, DROP_ALERTS.EXIT_MS);
    };

    dismissButton.addEventListener('click', close);

    // See docs/decisions/tweaks/alert-lifetime.md
    lifetimeBar.addEventListener('animationend', close);

    stack.style.setProperty('--tm-drop-top', `${getStackTop()}px`);
    stack.append(element);

    while (stack.children.length > DROP_ALERTS.MAX_VISIBLE) stack.firstElementChild?.remove();
  }

  private getStack(): HTMLElement {
    if (this.stack?.isConnected) return this.stack;

    this.stack = createNode('div', {
      className: STACK_CLASS,
      attributes: { 'aria-live': 'polite' },
    });

    document.body.append(this.stack);

    return this.stack;
  }
}
