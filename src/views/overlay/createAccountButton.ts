import { createNode } from '../../shared/dom';
import { openAccountMenuOnClick } from './openAccountMenuOnClick';

export function createAccountButton(place: number): HTMLElement {
  const button = createNode('button', {
    className: 'account',
    text: '▾',
    title: 'Change the account',
    attributes: { type: 'button', 'aria-label': `Change the account of slot ${place + 1}` },
  });

  openAccountMenuOnClick(button, place);

  return button;
}
