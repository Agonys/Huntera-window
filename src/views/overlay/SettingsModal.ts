import { GRID_LAYOUTS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { GridLayout, OverlayState } from '../../shared/types';

const ACTIVE_CLASS = 'active';

const LAYOUT_TITLES: Record<GridLayout, string> = {
  '1x1': 'One slot',
  '2x1': 'Two slots, side by side',
  '2x2': 'Four slots',
};

function getLayouts(): GridLayout[] {
  return Object.keys(GRID_LAYOUTS) as GridLayout[];
}

function createLayoutPreview(layout: GridLayout): HTMLElement {
  const { columns, rows } = GRID_LAYOUTS[layout];
  const cells = Array.from({ length: columns * rows }, () => createNode('i'));
  const preview = createNode('span', { className: 'preview', children: cells });

  preview.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

  return preview;
}

/** The settings window, over the darkened app. */
export class SettingsModal {
  private readonly layoutButtons = new Map<GridLayout, HTMLElement>();
  private readonly closeButton = this.createCloseButton();
  private readonly backdrop = this.createBackdrop();

  constructor() {
    document.body.append(this.backdrop);

    document.addEventListener('keydown', ({ key }) => {
      if (key === 'Escape' && !this.backdrop.hidden) window.multiview.closeSettings();
    });
  }

  render({ isSettingsOpen, settings }: OverlayState): void {
    const isOpening = isSettingsOpen && this.backdrop.hidden;

    this.backdrop.hidden = !isSettingsOpen;

    for (const [layout, button] of this.layoutButtons) {
      const isActive = layout === settings.layout;

      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }

    if (isOpening) this.closeButton.focus();
  }

  private createBackdrop(): HTMLElement {
    const backdrop = createNode('div', {
      className: 'backdrop',
      children: [this.createDialog()],
    });

    backdrop.hidden = true;

    backdrop.addEventListener('click', ({ target }) => {
      if (target === backdrop) window.multiview.closeSettings();
    });

    return backdrop;
  }

  private createDialog(): HTMLElement {
    const header = createNode('header', {
      children: [createNode('h1', { text: 'Settings' }), this.closeButton],
    });

    return createNode('section', {
      className: 'settings',
      attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' },
      children: [header, this.createLayoutSetting()],
    });
  }

  private createCloseButton(): HTMLElement {
    const button = createNode('button', {
      className: 'close',
      text: '×',
      title: 'Close (Esc)',
      attributes: { type: 'button', 'aria-label': 'Close settings' },
    });

    button.addEventListener('click', () => window.multiview.closeSettings());

    return button;
  }

  private createLayoutSetting(): HTMLElement {
    const choices = createNode('div', {
      className: 'choices',
      attributes: { role: 'group', 'aria-label': 'Layout' },
      children: getLayouts().map((layout) => this.createLayoutButton(layout)),
    });

    return createNode('div', {
      className: 'setting',
      children: [
        createNode('h2', { text: 'Layout' }),
        createNode('p', { text: 'How many game views are open.' }),
        choices,
      ],
    });
  }

  private createLayoutButton(layout: GridLayout): HTMLElement {
    const button = createNode('button', {
      className: 'choice',
      title: LAYOUT_TITLES[layout],
      attributes: { type: 'button' },
      children: [createLayoutPreview(layout), layout.replace('x', ' × ')],
    });

    button.addEventListener('click', () => window.multiview.changeSettings({ layout }));
    this.layoutButtons.set(layout, button);

    return button;
  }
}
