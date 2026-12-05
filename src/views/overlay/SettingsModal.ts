import { FRAME_RATE_LIMITS, GRID_LAYOUTS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { GameViewSettings, GridLayout, OverlayState } from '../../shared/types';
import { ChoiceSetting } from './ChoiceSetting';
import { createUpdateBadge } from './createUpdateBadge';
import { describeUpdates } from './describeUpdates';
import { getUpdateBadge } from './getUpdateBadge';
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

const ON_OFF = [
  { value: true, label: 'On' },
  { value: false, label: 'Off' },
];

function describeFrameRateLimit(limit: number): string {
  return limit ? String(limit) : 'Game';
}

export class SettingsModal {
  private readonly layoutButtons = new Map<GridLayout, HTMLElement>();
  private readonly version = createNode('h2');
  private readonly updates = createNode('p');
  private readonly updateControl = createNode('span', { className: 'update-control' });
  private readonly checkButton = this.createCheckButton();
  private gameViews: GameViewSettings | null = null;

  private readonly interactiveOverview = new ChoiceSetting({
    title: 'Interactive mode',
    description: [
      'On: play every window right in the overview; the keyboard goes to the window under the mouse.',
      'Off: click a window in the overview to open it full size.',
    ],
    choices: ON_OFF,
    onChoose: (interactiveOverview) => window.multiview.changeSettings({ interactiveOverview }),
  });

  private readonly floatingTexts = new ChoiceSetting({
    title: 'Floating texts',
    description: 'Damage, healing and experience numbers, spell words and speech over the map.',
    choices: ON_OFF,
    onChoose: (floatingTexts) => this.changeGameViews({ floatingTexts }),
  });

  private readonly frameRateLimit = new ChoiceSetting({
    title: 'Frame rate',
    description: 'How often each game view draws. Less saves CPU, GPU and memory.',
    choices: FRAME_RATE_LIMITS.map((limit) => ({
      value: limit,
      label: describeFrameRateLimit(limit),
      title: limit ? `${limit} frames per second` : 'As the game sets it: 60 frames per second',
    })),
    onChoose: (frameRateLimit) => this.changeGameViews({ frameRateLimit }),
  });

  private readonly showFrameRate = new ChoiceSetting({
    title: 'Frame rate counter',
    description: 'Frames per second in the bottom left corner of every game view.',
    choices: ON_OFF,
    onChoose: (showFrameRate) => this.changeGameViews({ showFrameRate }),
  });

  private readonly modal = new Modal({
    name: 'settings',
    title: 'Settings',
    children: [
      this.createLayoutSetting(),
      this.interactiveOverview.element,
      this.floatingTexts.element,
      this.frameRateLimit.element,
      this.showFrameRate.element,
      this.createVersionInfo(),
    ],
  });

  render(state: OverlayState): void {
    const { modal, settings, appVersion } = state;

    this.modal.render(modal);
    this.version.textContent = `Version ${appVersion}`;
    this.updates.textContent = describeUpdates(state);
    this.renderUpdateControl(state);
    this.gameViews = settings.gameViews;
    this.interactiveOverview.render(settings.interactiveOverview);
    this.floatingTexts.render(settings.gameViews.floatingTexts);
    this.frameRateLimit.render(settings.gameViews.frameRateLimit);
    this.showFrameRate.render(settings.gameViews.showFrameRate);

    for (const [layout, button] of this.layoutButtons) {
      const isActive = layout === settings.layout;

      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  }

  private changeGameViews(change: Partial<GameViewSettings>): void {
    if (!this.gameViews) return;

    // A second click may come before the state of the first.
    this.gameViews = { ...this.gameViews, ...change };
    window.multiview.changeSettings({ gameViews: this.gameViews });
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
    const whatsNew = createNode('button', {
      className: 'whats-new-button',
      text: 'What’s new',
      title: 'What changed in each version',
      attributes: { type: 'button' },
    });

    whatsNew.addEventListener('click', () => window.multiview.openModal('whats-new'));

    return createNode('div', {
      className: 'setting version',
      children: [
        this.version,
        this.updates,
        createNode('div', {
          className: 'version-actions',
          children: [whatsNew, this.updateControl],
        }),
      ],
    });
  }

  /** The same badge as in the tab bar while the updater works; otherwise a button to check. */
  private renderUpdateControl(state: OverlayState): void {
    const badge = getUpdateBadge(state);

    this.checkButton.toggleAttribute('disabled', !state.isInstalled);
    this.updateControl.replaceChildren(badge ? createUpdateBadge(badge) : this.checkButton);
  }

  private createCheckButton(): HTMLElement {
    const button = createNode('button', {
      className: 'check-updates-button',
      text: 'Check for updates',
      title: 'Look for a new version now. One that is found downloads by itself.',
      attributes: { type: 'button' },
    });

    button.addEventListener('click', () => window.multiview.checkForUpdates());

    return button;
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
