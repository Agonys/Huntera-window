import { getClosest } from '../../utils/getClosest';
import { addStyles } from '../addStyles';
import { domObserver } from '../domObserver';
import { getScopeAttribute, getScopedNodeFactory } from './createScopedNode';
import { getOptionsTabStyles } from './OptionsTab.styles';
import { OptionsSwitch } from './OptionsSwitch';
import type { OptionsSection } from './types';

const WINDOW_SELECTOR = 'section.options-settings';
const TABS_SELECTOR = '.options-tabs';
const TAB_ID = 'options-tab-tm-tweaks';
const PANEL_ID = 'options-panel-tm-tweaks';
const ACTIVE_CLASS = 'tm-options-active';
const GAME_PANEL_SELECTOR = `.options-entries:not(#${PANEL_ID})`;
const SELECTED_GAME_TAB_SELECTOR = `button[aria-selected="true"]:not(#${TAB_ID})`;

/** @see docs/decisions/tweaks/options-tab.md */
export class OptionsTab {
  private readonly sections: OptionsSection[] = [];
  private switches: OptionsSwitch[] = [];
  private selectedGameTab: Element | null = null;
  private isStarted = false;

  addSection(section: OptionsSection): void {
    this.sections.push(section);

    if (this.isStarted) return;

    this.isStarted = true;

    addStyles(getOptionsTabStyles({ activeClass: ACTIVE_CLASS, panelId: PANEL_ID }));
    domObserver.onChangedFrame(() => this.ensure());
  }

  private ensure(): void {
    const optionsWindow = document.querySelector(WINDOW_SELECTOR);
    const tabs = optionsWindow?.querySelector(TABS_SELECTOR);
    const gamePanel = optionsWindow?.querySelector(GAME_PANEL_SELECTOR);

    if (!optionsWindow || !tabs || !gamePanel) return;

    const scopeAttribute = getScopeAttribute(tabs);

    this.ensureTab(optionsWindow, tabs, scopeAttribute);
    this.ensurePanel(optionsWindow, gamePanel, scopeAttribute);

    for (const optionsSwitch of this.switches) optionsSwitch.sync();
  }

  private ensureTab(optionsWindow: Element, tabs: Element, scopeAttribute: string | null): void {
    const existingTab = tabs.querySelector(`#${TAB_ID}`);

    if (!existingTab) {
      tabs.append(this.createTab(optionsWindow, tabs, scopeAttribute));
    } else if (existingTab.nextElementSibling) {
      tabs.append(existingTab);
    }
  }

  private createTab(
    optionsWindow: Element,
    tabs: Element,
    scopeAttribute: string | null,
  ): HTMLElement {
    const tab = getScopedNodeFactory(scopeAttribute)('button', {
      text: 'Tweaks',
      title: 'Huntera tweaks',
      attributes: {
        type: 'button',
        id: TAB_ID,
        role: 'tab',
        'aria-controls': PANEL_ID,
        'aria-selected': 'false',
      },
    });

    tab.addEventListener('click', () => this.open(optionsWindow));

    // Capturing: leave our tab before the game re-renders its own.
    tabs.addEventListener(
      'click',
      (event) => {
        const clickedTab = getClosest(event, 'button[role="tab"]');

        if (clickedTab && clickedTab !== tab) this.close(optionsWindow);
      },
      true,
    );

    return tab;
  }

  private ensurePanel(
    optionsWindow: Element,
    gamePanel: Element,
    scopeAttribute: string | null,
  ): void {
    const panel = optionsWindow.querySelector(`#${PANEL_ID}`) ?? this.createPanel(scopeAttribute);

    if (panel.previousElementSibling !== gamePanel) gamePanel.after(panel);
  }

  private createPanel(scopeAttribute: string | null): HTMLElement {
    const createScopedNode = getScopedNodeFactory(scopeAttribute);

    const panel = createScopedNode('div', {
      className: 'options-entries',
      attributes: {
        id: PANEL_ID,
        role: 'tabpanel',
        'aria-labelledby': TAB_ID,
        tabindex: '0',
      },
    });

    this.switches = [];

    this.sections.forEach(({ title, intro, settings }, sectionIndex) => {
      const switches = settings.map(
        (setting, settingIndex) =>
          new OptionsSwitch(setting, `options-tm-${sectionIndex}-${settingIndex}`, scopeAttribute),
      );

      const introNode = createScopedNode('div', {
        className: 'options-section-intro',
        children: [createScopedNode('h2', { text: title }), createScopedNode('p', { text: intro })],
      });

      panel.append(introNode, ...switches.map(({ element }) => element));
      this.switches.push(...switches);
    });

    return panel;
  }

  private open(optionsWindow: Element): void {
    if (optionsWindow.classList.contains(ACTIVE_CLASS)) return;

    this.selectedGameTab = optionsWindow.querySelector(
      `${TABS_SELECTOR} ${SELECTED_GAME_TAB_SELECTOR}`,
    );

    this.selectedGameTab?.setAttribute('aria-selected', 'false');
    optionsWindow.querySelector(`#${TAB_ID}`)?.setAttribute('aria-selected', 'true');
    optionsWindow.classList.add(ACTIVE_CLASS);
  }

  private close(optionsWindow: Element): void {
    if (!optionsWindow.classList.contains(ACTIVE_CLASS)) return;

    optionsWindow.classList.remove(ACTIVE_CLASS);
    optionsWindow.querySelector(`#${TAB_ID}`)?.setAttribute('aria-selected', 'false');
    this.selectedGameTab?.setAttribute('aria-selected', 'true');
    this.selectedGameTab = null;
  }
}
