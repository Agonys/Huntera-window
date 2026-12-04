import { GRID_LAYOUTS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { GridLayout, OverlayState } from '../../shared/types';
import { Modal } from './Modal';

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

function describeUpdates({ updateVersion, isInstalled }: OverlayState): string {
  if (!isInstalled) return 'Running from source, so it doesn’t update itself.';
  if (updateVersion) return `${updateVersion} is downloaded and installs when you restart.`;

  return 'Updates itself from the GitHub releases.';
}

export class SettingsModal {
  private readonly layoutButtons = new Map<GridLayout, HTMLElement>();
  private readonly version = createNode('h2');
  private readonly updates = createNode('p');

  private readonly modal = new Modal({
    name: 'settings',
    title: 'Settings',
    children: [this.createLayoutSetting(), this.createVersionInfo()],
  });

  render(state: OverlayState): void {
    const { modal, settings, appVersion } = state;

    this.modal.render(modal);
    this.version.textContent = `Version ${appVersion}`;
    this.updates.textContent = describeUpdates(state);

    for (const [layout, button] of this.layoutButtons) {
      const isActive = layout === settings.layout;

      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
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

  private createVersionInfo(): HTMLElement {
    return createNode('div', {
      className: 'setting version',
      children: [this.version, this.updates],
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
