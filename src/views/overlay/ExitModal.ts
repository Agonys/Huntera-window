import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { Modal } from './Modal';

const NOTES = [
  'All game views close.',
  'Free accounts (FACC) stop: they only play while their game view is open.',
  'Premium accounts (PACC) keep hunting, or train offline if they are in a city.',
];

export class ExitModal {
  private readonly update = createNode('p', { className: 'exit-update' });

  private readonly modal = new Modal({
    name: 'exit',
    title: 'Close the app?',
    closeLabel: 'Cancel',
    children: [this.createContent()],
  });

  render({ modal, updateVersion }: OverlayState): void {
    this.modal.render(modal);
    this.update.hidden = !updateVersion;
    this.update.textContent = updateVersion ? `The update to ${updateVersion} installs now.` : '';
  }

  private createContent(): HTMLElement {
    const cancel = createNode('button', { text: 'Cancel', attributes: { type: 'button' } });
    const quit = createNode('button', {
      className: 'danger',
      text: 'Close the app',
      attributes: { type: 'button' },
    });

    cancel.addEventListener('click', () => window.multiview.closeModal());
    quit.addEventListener('click', () => window.multiview.quitApp());

    return createNode('div', {
      className: 'exit-body',
      children: [
        createNode('ul', { children: NOTES.map((note) => createNode('li', { text: note })) }),
        this.update,
        createNode('div', { className: 'actions', children: [cancel, quit] }),
      ],
    });
  }
}
