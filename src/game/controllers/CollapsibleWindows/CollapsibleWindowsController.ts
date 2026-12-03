import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, domObserver, storage } from '../../services';
import { createHeaderButton, getClosest } from '../../utils';
import { getCollapsibleWindowsStyles } from './CollapsibleWindows.styles';

const COLLAPSED_CLASS = 'tm-collapsed';
const BUTTON_CLASS = 'tm-collapse-btn';
const HEADER_SELECTOR = ':scope > header';

const TARGETS = [
  { key: 'chat', selector: 'section.chat-panel' },
  { key: 'analyzer', selector: 'section.hunt-analyzer-window' },
  { key: 'loot', selector: 'section.loot-window' },
  { key: 'twitch', selector: 'section.twitch-window' },
];

/** Collapses Chat, Hunt Analyzer, Session Loot and Twitch to their headers. */
export class CollapsibleWindowsController extends BaseController {
  readonly name = 'collapsibleWindows';

  private collapsed: Record<string, boolean> = {};

  init(): void {
    this.collapsed = storage.get(STORAGE_KEYS.COLLAPSED_WINDOWS, {});

    addStyles(
      getCollapsibleWindowsStyles({
        collapsedClass: COLLAPSED_CLASS,
        buttonClass: BUTTON_CLASS,
      }),
    );

    this.scan();
    domObserver.onChangedFrame(() => this.scan());
  }

  private scan(): void {
    for (const { key, selector } of TARGETS) {
      for (const section of document.querySelectorAll(selector)) this.addButton(section, key);
    }
  }

  private addButton(section: Element, key: string): void {
    const header = section.querySelector<HTMLElement>(HEADER_SELECTOR);

    if (!header || header.querySelector(`.${BUTTON_CLASS}`)) return;

    const button = createHeaderButton({
      className: BUTTON_CLASS,
      onClick: () => this.toggle(section, key),
    });

    header.addEventListener('dblclick', (event) => {
      if (!getClosest(event, 'button')) button.click();
    });

    const actions = header.querySelector('.window-actions');

    if (actions) actions.prepend(button);
    else header.append(button);

    this.render(section, !!this.collapsed[key]);
  }

  private toggle(section: Element, key: string): void {
    const isCollapsed = !section.classList.contains(COLLAPSED_CLASS);

    this.collapsed[key] = isCollapsed;
    storage.set(STORAGE_KEYS.COLLAPSED_WINDOWS, this.collapsed);
    this.render(section, isCollapsed);
  }

  private render(section: Element, isCollapsed: boolean): void {
    section.classList.toggle(COLLAPSED_CLASS, isCollapsed);

    const button = section.querySelector<HTMLElement>(`${HEADER_SELECTOR} .${BUTTON_CLASS}`);

    if (!button) return;

    const label = isCollapsed ? 'Restore' : 'Collapse';

    button.textContent = isCollapsed ? '▢' : '▁';
    button.title = label;
    button.ariaLabel = label;
  }
}
