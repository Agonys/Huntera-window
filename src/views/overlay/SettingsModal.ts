import { FRAME_RATE_LIMITS, GRID_LAYOUTS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { AppSettings, GameViewSettings, GridLayout, OverlayState } from '../../shared/types';
import { ChoiceSetting } from './ChoiceSetting';
import { createIcon } from './createIcon';
import { createSettingRow } from './createSettingRow';
import { createSettingsSection } from './createSettingsSection';
import { createUpdateBadge } from './createUpdateBadge';
import { describeUpdates } from './describeUpdates';
import { getUpdateBadge } from './getUpdateBadge';
import { Modal } from './Modal';
import type { SettingsIcon } from './settingsIcons';
import { ToggleSetting } from './ToggleSetting';

const ACTIVE_CLASS = 'active';

const LAYOUT_TITLES: Record<GridLayout, string> = {
  '1x1': 'One slot',
  '2x1': 'Two slots, side by side',
  '2x2': 'Four slots',
};

type PageName = 'general' | 'gameViews' | 'about';

interface Page {
  name: PageName;
  label: string;
  icon: SettingsIcon;
  sections: HTMLElement[];
}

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

function describeFrameRateLimit(limit: number): string {
  return limit ? String(limit) : 'Game';
}

/** @see docs/decisions/app/settings-window.md */
export class SettingsModal {
  private readonly layoutButtons = new Map<GridLayout, HTMLElement>();
  private readonly version = createNode('h3');
  private readonly updates = createNode('p');
  private readonly updateControl = createNode('span', { className: 'update-control' });
  private readonly checkButton = this.createCheckButton();
  private readonly pageButtons = new Map<PageName, HTMLElement>();
  private readonly pageElements = new Map<PageName, HTMLElement>();
  private currentPage: PageName = 'general';
  private settings: AppSettings | null = null;

  private readonly interactiveOverview = new ToggleSetting({
    title: 'Interactive mode',
    description: [
      'On: play every window right in the overview; the keyboard goes to the window under the mouse.',
      'Off: click a window in the overview to open it full size.',
    ],
    onToggle: (interactiveOverview) => window.multiview.changeSettings({ interactiveOverview }),
  });

  private readonly holdAltToArrange = new ToggleSetting({
    title: 'Hold Alt to arrange',
    description:
      'With Interactive mode on: while you hold Alt in the overview, drag a window to swap places or click it to open it full size.',
    onToggle: (holdAltToArrange) => window.multiview.changeSettings({ holdAltToArrange }),
  });

  private readonly floatingTexts = new ToggleSetting({
    title: 'Floating texts',
    description: 'Damage, healing and experience numbers, spell words and speech over the map.',
    onToggle: (floatingTexts) => this.changeGameViews({ floatingTexts }),
  });

  private readonly lighting = new ToggleSetting({
    title: 'Lighting',
    description:
      'Darkness below ground and in caves, with the light of characters, torches and spells. Off: the map is fully lit everywhere.',
    onToggle: (lighting) => this.changeGameViews({ lighting }),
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

  private readonly showFrameRate = new ToggleSetting({
    title: 'Frame rate counter',
    description: 'Frames per second in the bottom left corner of every game view.',
    onToggle: (showFrameRate) => this.changeGameViews({ showFrameRate }),
  });

  private readonly rememberWindowPositions = new ToggleSetting({
    title: 'Remember window positions',
    description:
      'Inventory, Party, Blessings, Quick sell, Hunt report, Minimap and other windows open where you last moved them, in every game view, and keep their corner at any size.',
    onToggle: (rememberWindowPositions) => this.changeGameViews({ rememberWindowPositions }),
  });

  private readonly modal = new Modal({
    name: 'settings',
    title: 'Settings',
    children: [this.createBody()],
  });

  render(state: OverlayState): void {
    const { modal, settings, appVersion } = state;

    this.modal.render(modal);
    this.settings = settings;
    this.version.textContent = `Version ${appVersion}`;
    this.updates.textContent = describeUpdates(state);
    this.renderUpdateControl(state);
    this.interactiveOverview.render(settings.interactiveOverview);
    this.holdAltToArrange.render(settings.holdAltToArrange, !settings.interactiveOverview);
    this.floatingTexts.render(settings.gameViews.floatingTexts);
    this.lighting.render(settings.gameViews.lighting);
    this.frameRateLimit.render(settings.gameViews.frameRateLimit);
    this.showFrameRate.render(settings.gameViews.showFrameRate);
    this.rememberWindowPositions.render(settings.gameViews.rememberWindowPositions);

    for (const [layout, button] of this.layoutButtons) {
      const isActive = layout === settings.layout;

      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  }

  private changeGameViews(change: Partial<GameViewSettings>): void {
    if (!this.settings) return;

    // A second click may come before the state of the first.
    const gameViews = { ...this.settings.gameViews, ...change };

    this.settings = { ...this.settings, gameViews };
    window.multiview.changeSettings({ gameViews });
  }

  private createBody(): HTMLElement {
    const pages: Page[] = [
      {
        name: 'general',
        label: 'General',
        icon: 'general',
        sections: [
          createSettingsSection('Window', [this.createLayoutSetting()]),
          createSettingsSection('Overview', [
            this.interactiveOverview.element,
            this.holdAltToArrange.element,
          ]),
        ],
      },
      {
        name: 'gameViews',
        label: 'Game views',
        icon: 'gameViews',
        sections: [
          createSettingsSection('Map', [this.floatingTexts.element, this.lighting.element]),
          createSettingsSection('Windows', [this.rememberWindowPositions.element]),
          createSettingsSection('Performance', [
            this.frameRateLimit.element,
            this.showFrameRate.element,
          ]),
        ],
      },
      {
        name: 'about',
        label: 'About',
        icon: 'about',
        sections: [createSettingsSection('Updates', this.createVersionRows())],
      },
    ];

    const nav = createNode('nav', {
      className: 'settings-nav',
      attributes: { 'aria-label': 'Settings pages' },
      children: pages.map((page) => this.createPageButton(page)),
    });

    const content = createNode('div', {
      className: 'settings-pages',
      children: pages.map((page) => this.createPage(page)),
    });

    this.showPage(this.currentPage);

    return createNode('div', { className: 'settings-body', children: [nav, content] });
  }

  private createPageButton({ name, label, icon }: Page): HTMLElement {
    const button = createNode('button', {
      className: 'settings-nav-item',
      attributes: { type: 'button' },
      children: [createIcon(icon), label],
    });

    button.addEventListener('click', () => this.showPage(name));
    this.pageButtons.set(name, button);

    return button;
  }

  private createPage({ name, label, sections }: Page): HTMLElement {
    const page = createNode('div', {
      className: 'settings-page',
      attributes: { 'aria-label': label },
      children: sections,
    });

    this.pageElements.set(name, page);

    return page;
  }

  private showPage(name: PageName): void {
    this.currentPage = name;

    for (const [pageName, button] of this.pageButtons) {
      if (pageName === name) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }

    for (const [pageName, page] of this.pageElements) page.hidden = pageName !== name;
  }

  private createLayoutSetting(): HTMLElement {
    const choices = createNode('div', {
      className: 'choices layouts',
      attributes: { role: 'group', 'aria-label': 'Layout' },
      children: getLayouts().map((layout) => this.createLayoutButton(layout)),
    });

    return createSettingRow({
      title: 'Layout',
      description: 'How many game views are open.',
      control: choices,
    });
  }

  private createVersionRows(): HTMLElement[] {
    const whatsNew = createNode('button', {
      className: 'whats-new-button',
      text: 'What’s new',
      title: 'What changed in each version',
      attributes: { type: 'button' },
    });

    whatsNew.addEventListener('click', () => window.multiview.openModal('whats-new'));

    const version = createNode('div', {
      className: 'setting-row version',
      children: [
        createNode('div', { className: 'setting-copy', children: [this.version, this.updates] }),
        this.updateControl,
      ],
    });

    return [
      version,
      createSettingRow({
        title: 'Changes',
        description: 'What changed in each version, with how to get to it.',
        control: whatsNew,
      }),
    ];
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
