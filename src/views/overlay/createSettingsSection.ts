import { createNode } from '../../shared/dom';

/** A heading over a card of setting rows. */
export function createSettingsSection(title: string, rows: HTMLElement[]): HTMLElement {
  return createNode('section', {
    className: 'settings-section',
    children: [
      createNode('h2', { text: title }),
      createNode('div', { className: 'settings-card', children: rows }),
    ],
  });
}
