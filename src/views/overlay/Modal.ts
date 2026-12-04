import { createNode } from '../../shared/dom';
import type { ModalName } from '../../shared/types';

interface ModalOptions {
  name: ModalName;
  title: string;
  /** For screen readers; "Close <title>" by default. */
  closeLabel?: string;
  children: Node[];
}

/** A window over the darkened app. */
export class Modal {
  private readonly name: ModalName;
  private readonly closeButton: HTMLElement;
  private readonly backdrop: HTMLElement;

  constructor({
    name,
    title,
    closeLabel = `Close ${title.toLowerCase()}`,
    children,
  }: ModalOptions) {
    this.name = name;
    this.closeButton = this.createCloseButton(closeLabel);
    this.backdrop = this.createBackdrop(title, children);

    document.body.append(this.backdrop);

    document.addEventListener('keydown', ({ key }) => {
      if (key === 'Escape' && !this.backdrop.hidden) window.multiview.closeModal();
    });
  }

  render(openModal: ModalName | null): void {
    const isOpen = openModal === this.name;
    const isOpening = isOpen && this.backdrop.hidden;

    this.backdrop.hidden = !isOpen;

    if (isOpening) this.closeButton.focus();
  }

  private createBackdrop(title: string, children: Node[]): HTMLElement {
    const header = createNode('header', {
      children: [createNode('h1', { text: title }), this.closeButton],
    });

    const dialog = createNode('section', {
      className: `modal ${this.name}`,
      attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      children: [header, ...children],
    });

    const backdrop = createNode('div', { className: 'backdrop', children: [dialog] });

    backdrop.hidden = true;

    backdrop.addEventListener('click', ({ target }) => {
      if (target === backdrop) window.multiview.closeModal();
    });

    return backdrop;
  }

  private createCloseButton(label: string): HTMLElement {
    const button = createNode('button', {
      className: 'close',
      text: '×',
      title: 'Close (Esc)',
      attributes: { type: 'button', 'aria-label': label },
    });

    button.addEventListener('click', () => window.multiview.closeModal());

    return button;
  }
}
