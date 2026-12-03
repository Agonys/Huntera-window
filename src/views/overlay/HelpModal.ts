import { HELP_SECTIONS, HOTKEYS } from '../../config/help';
import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { Modal } from './Modal';

function createSection(title: string, content: Node): HTMLElement {
  return createNode('div', {
    className: 'help-section',
    children: [createNode('h2', { text: title }), content],
  });
}

function createHotkeys(): HTMLElement {
  const rows = HOTKEYS.flatMap(({ keys, action }) => [
    createNode('dt', { children: keys.map((key) => createNode('kbd', { text: key })) }),
    createNode('dd', { text: action }),
  ]);

  return createNode('dl', { children: rows });
}

function createNotes(notes: string[]): HTMLElement {
  return createNode('ul', { children: notes.map((note) => createNode('li', { text: note })) });
}

export class HelpModal {
  private readonly modal = new Modal({
    name: 'help',
    title: 'Help',
    children: [
      createSection('Keyboard', createHotkeys()),
      ...HELP_SECTIONS.map(({ title, notes }) => createSection(title, createNotes(notes))),
    ],
  });

  render({ modal }: OverlayState): void {
    this.modal.render(modal);
  }
}
