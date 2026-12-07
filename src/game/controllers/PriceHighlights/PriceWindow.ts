import { createNode } from '../../../shared/dom';
import { priceState, savePriceState } from '../../services';
import type { WindowPosition } from '../../types';
import { bringToFront, dragWindow, keepOnScreen } from '../../utils';
import { AlertSettingsForm } from './AlertSettingsForm';
import { INVENTORY_SELECTOR, type RuleCounts } from './paintSlots';
import { RuleList } from './RuleList';

export const WINDOW_CLASS = 'tm-price-window';

const DEFAULT_POSITION: WindowPosition = { left: 80, top: 80 };
const INVENTORY_OFFSET_PX = 310;
const SCREEN_MARGIN_PX = 8;

interface PriceWindowOptions {
  repaint: () => void;
  onClose: () => void;
}

function getDefaultPosition(): WindowPosition {
  const inventory = document.querySelector(INVENTORY_SELECTOR)?.getBoundingClientRect();

  if (!inventory?.width) return DEFAULT_POSITION;

  return {
    left: Math.max(SCREEN_MARGIN_PX, inventory.left - INVENTORY_OFFSET_PX),
    top: inventory.top,
  };
}

/** The Price highlights window: rules and alert settings. */
export class PriceWindow {
  private readonly element = createNode('section', { className: WINDOW_CLASS });
  private readonly ruleList: RuleList;
  private readonly alertSettings = new AlertSettingsForm();

  constructor({ repaint, onClose }: PriceWindowOptions) {
    this.ruleList = new RuleList(repaint);

    this.element.hidden = true;
    this.element.addEventListener('pointerdown', () => bringToFront(this.element), true);

    this.element.append(
      this.createHeader(onClose),
      createNode('h3', {
        text: 'Item value (gp) → border colour · first match wins',
        title: 'Rules are checked top to bottom; the first one that matches colours the slot.',
      }),
      this.ruleList.element,
      this.createFooter(),
      this.alertSettings.element,
    );

    document.body.append(this.element);
  }

  renderRules(): void {
    this.ruleList.render();
  }

  renderCounts(counts: RuleCounts): void {
    this.ruleList.renderCounts(counts);
  }

  renderAlertSettings(): void {
    this.alertSettings.render();
  }

  setOpen(isOpen: boolean): void {
    this.element.hidden = !isOpen;

    if (!isOpen) return;

    this.keepOnScreen();
    bringToFront(this.element);
  }

  private createHeader(onClose: () => void): HTMLElement {
    const closeButton = createNode('button', {
      text: '×',
      attributes: { type: 'button', 'aria-label': 'Close price highlights' },
    });

    closeButton.addEventListener('click', onClose);

    const header = createNode('header', {
      children: [createNode('span', { text: 'Price highlights' }), closeButton],
    });

    header.addEventListener('pointerdown', (event) => this.startDrag(event));

    return header;
  }

  private createFooter(): HTMLElement {
    const addButton = createNode('button', {
      className: 'tm-price-add',
      text: '+ Add rule',
      attributes: { type: 'button' },
    });

    addButton.addEventListener('click', () => this.ruleList.addRule());

    const note = createNode('span', {
      className: 'tm-price-note',
      text: 'Value: Own value, else the analyzer mode (Npc / Auction). 1k, 2.5k, 1kk ok.',
    });

    return createNode('footer', { children: [note, addButton] });
  }

  private getPosition(): WindowPosition {
    priceState.pos ??= getDefaultPosition();

    return priceState.pos;
  }

  private moveTo(position: WindowPosition): void {
    priceState.pos = position;

    this.element.style.left = `${position.left}px`;
    this.element.style.top = `${position.top}px`;
  }

  private keepOnScreen(): void {
    const position = keepOnScreen(this.element, this.getPosition());

    if (position) this.moveTo(position);
  }

  private startDrag(event: PointerEvent): void {
    dragWindow(event, {
      element: this.element,
      from: this.getPosition(),
      moveTo: (position) => this.moveTo(position),
      onEnd: () => {
        this.keepOnScreen();
        savePriceState();
      },
    });
  }
}
