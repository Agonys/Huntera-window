import { createNode } from '../../../shared/dom';
import { priceState, savePriceState } from '../../services';
import type { WindowPosition } from '../../types';
import { getClosest } from '../../utils';
import { AlertSettingsForm } from './AlertSettingsForm';
import { INVENTORY_SELECTOR, type RuleCounts } from './paintSlots';
import { RuleList } from './RuleList';

export const WINDOW_CLASS = 'tm-price-window';

const MAIN_BUTTON = 0;
const OPEN_GAME_WINDOWS_SELECTOR = 'section[class*="-window"]';
const DEFAULT_POSITION: WindowPosition = { left: 80, top: 80 };
const INVENTORY_OFFSET_PX = 310;
const SCREEN_MARGIN_PX = 8;
const MIN_VISIBLE_WIDTH_PX = 80;
const MIN_VISIBLE_HEIGHT_PX = 30;

interface PriceWindowOptions {
  repaint: () => void;
  onClose: () => void;
}

function getZIndex(zIndex: string): number {
  return parseInt(zIndex, 10) || 0;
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
    this.element.addEventListener('pointerdown', () => this.bringToFront(), true);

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
    this.bringToFront();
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
    const { left, top } = this.getPosition();
    const { width } = this.element.getBoundingClientRect();

    if (!width) return;

    const maxLeft = innerWidth - Math.min(width, MIN_VISIBLE_WIDTH_PX);
    const maxTop = innerHeight - MIN_VISIBLE_HEIGHT_PX;

    this.moveTo({
      left: Math.min(Math.max(0, left), maxLeft),
      top: Math.min(Math.max(0, top), maxTop),
    });
  }

  private bringToFront(): void {
    const gameWindows = document.querySelectorAll<HTMLElement>(OPEN_GAME_WINDOWS_SELECTOR);

    const openWindows = [...gameWindows].filter(
      (gameWindow) => gameWindow !== this.element && !gameWindow.hidden && gameWindow.offsetParent,
    );

    const topZIndex = openWindows.reduce(
      (highest, gameWindow) => Math.max(highest, getZIndex(getComputedStyle(gameWindow).zIndex)),
      0,
    );

    if (getZIndex(this.element.style.zIndex) <= topZIndex) {
      this.element.style.zIndex = String(topZIndex + 1);
    }
  }

  private startDrag(event: PointerEvent): void {
    if (event.button !== MAIN_BUTTON || getClosest(event, 'button')) return;

    event.preventDefault();

    const { clientX: startX, clientY: startY } = event;
    const { left, top } = this.getPosition();
    const drag = new AbortController();
    const listenerOptions = { signal: drag.signal };

    const handleMove = ({ clientX, clientY }: PointerEvent): void => {
      this.moveTo({ left: left + clientX - startX, top: top + clientY - startY });
    };

    const handleEnd = (): void => {
      drag.abort();
      this.keepOnScreen();
      savePriceState();
    };

    window.addEventListener('pointermove', handleMove, listenerOptions);
    window.addEventListener('pointerup', handleEnd, listenerOptions);
  }
}
