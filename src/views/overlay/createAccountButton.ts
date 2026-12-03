import { createNode } from '../../shared/dom';

export function createAccountButton(place: number): HTMLElement {
  const button = createNode('button', {
    className: 'account',
    text: '▾',
    title: 'Change the account',
    attributes: { type: 'button', 'aria-label': `Change the account of slot ${place + 1}` },
  });

  button.addEventListener('click', (event) => {
    // Not a click on the tile behind it.
    event.stopPropagation();
    window.multiview.showAccountMenu(place);
  });

  return button;
}
