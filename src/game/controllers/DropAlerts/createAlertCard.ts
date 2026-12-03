import { createNode } from '../../../shared/dom';
import { formatGold } from '../../../shared/utils';
import { game, type DropPlace } from '../../services';

export interface AlertItem {
  itemId: number;
  name: string;
  count: number;
  value: number;
  place: DropPlace;
  isTest?: boolean;
}

interface AlertCard {
  element: HTMLElement;
  dismissButton: HTMLElement;
  lifetimeBar: HTMLElement;
  stopIcon: (() => void) | undefined;
}

const ICON_SIZE_PX = 64;

function createSpan(className: string, text?: string): HTMLElement {
  return createNode('span', { className, text });
}

function createHeader(isTest: boolean, dismissButton: HTMLElement): HTMLElement {
  const signal = createNode('span', {
    className: 'tm-drop-signal',
    children: [createNode('i'), createNode('i'), createNode('i')],
  });

  return createNode('header', {
    className: 'tm-drop-head',
    children: [
      signal,
      createNode('span', { text: isTest ? 'HUNTERA • PREVIEW' : 'HUNTERA • YOUR HUNT' }),
      createSpan('tm-drop-tag', 'VALUABLE DROP'),
      dismissButton,
    ],
  });
}

function createItemIcon(canvas: HTMLCanvasElement, count: number): HTMLElement {
  const icon = createNode('div', {
    className: 'tm-drop-item',
    children: [createSpan('tm-drop-orbit'), createSpan('tm-drop-corners'), canvas],
  });

  if (count > 1) icon.append(createSpan('tm-drop-qty', `×${count}`));

  return icon;
}

function createPlaceText(place: DropPlace): HTMLElement {
  const children =
    place === 'session'
      ? ['Dropped into ', createNode('strong', { text: 'Session Loot' })]
      : [createNode('strong', { text: 'You' }), ' looted'];

  return createNode('p', { children });
}

function createValueText(value: number, count: number): HTMLElement {
  const text =
    count > 1 ? `${formatGold(value)} each · ${formatGold(value * count)}` : formatGold(value);

  return createNode('p', {
    className: 'tm-drop-value',
    children: [createNode('span', { text: '◇' }), text],
  });
}

export function createAlertCard(item: AlertItem): AlertCard {
  const { itemId, name, count, value, place, isTest = false } = item;

  const canvas = createNode('canvas');

  canvas.width = ICON_SIZE_PX;
  canvas.height = ICON_SIZE_PX;

  const dismissButton = createNode('button', {
    className: 'tm-drop-dismiss',
    text: '×',
    attributes: { type: 'button', 'aria-label': 'Close notification' },
  });

  const info = createNode('div', {
    className: 'tm-drop-info',
    children: [
      createPlaceText(place),
      createNode('h2', { text: name }),
      createValueText(value, count),
    ],
  });

  const body = createNode('div', {
    className: 'tm-drop-body',
    children: [createItemIcon(canvas, count), info],
  });

  const lifetimeBar = createNode('span');
  const lifetime = createNode('div', { className: 'tm-drop-life', children: [lifetimeBar] });

  const element = createNode('article', {
    className: 'tm-drop',
    children: [
      createNode('div', { className: 'tm-drop-scan' }),
      createHeader(isTest, dismissButton),
      body,
      lifetime,
    ],
  });

  return {
    element,
    dismissButton,
    lifetimeBar,
    stopIcon: game.drawItemIcon(itemId, canvas, count),
  };
}
