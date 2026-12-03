import { ADVENTURES_SCROLL } from '../../../config/game';
import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { domObserver, storage } from '../../services';
import { getViewKey } from './getViewKey';

const WINDOW_SELECTOR = 'section.adventure-window';

function getContainerName(container: Element): string {
  const [firstClass] = container.classList;

  return firstClass ?? container.tagName;
}

/** Keeps each list's scroll position in the Adventures window between opens. */
export class AdventuresScrollController extends BaseController {
  readonly name = 'adventuresScroll';

  private positions: Record<string, number> = {};
  private ignoreScrollUntil = 0;
  private wasVisible = false;
  private lastViewKey = '';

  private readonly savePositions = storage.createDebouncedSave(
    STORAGE_KEYS.ADVENTURES_SCROLL,
    () => this.positions,
    ADVENTURES_SCROLL.SAVE_DELAY_MS,
  );

  init(): void {
    this.positions = storage.get(STORAGE_KEYS.ADVENTURES_SCROLL, {});

    document.addEventListener('scroll', this.handleScroll, true);
    domObserver.onChangedFrame(this.handleChange);
  }

  private readonly handleScroll = ({ target }: Event): void => {
    if (!(target instanceof Element) || Date.now() < this.ignoreScrollUntil) return;

    const adventuresWindow = target.closest<HTMLElement>(WINDOW_SELECTOR);

    if (!adventuresWindow || adventuresWindow.hidden) return;

    const key = `${getViewKey(adventuresWindow)}#${getContainerName(target)}`;

    this.positions[key] = target.scrollTop;
    this.savePositions();
  };

  private readonly handleChange = (): void => {
    const adventuresWindow = document.querySelector<HTMLElement>(WINDOW_SELECTOR);

    if (!adventuresWindow || adventuresWindow.hidden) {
      this.wasVisible = false;
      return;
    }

    const viewKey = getViewKey(adventuresWindow);

    if (!this.wasVisible || viewKey !== this.lastViewKey) this.restore(adventuresWindow);

    this.wasVisible = true;
    this.lastViewKey = viewKey;
  };

  /** @see docs/decisions/tweaks/adventures-scroll.md */
  private restore(adventuresWindow: HTMLElement): void {
    const prefix = `${getViewKey(adventuresWindow)}#`;
    const apply = (): void => this.applyPositions(adventuresWindow, prefix);

    this.ignoreScrollUntil = Date.now() + ADVENTURES_SCROLL.IGNORE_GAME_SCROLL_MS;

    requestAnimationFrame(apply);

    for (const delayMs of ADVENTURES_SCROLL.RESTORE_AT_MS) setTimeout(apply, delayMs);
  }

  private applyPositions(adventuresWindow: HTMLElement, prefix: string): void {
    for (const [key, scrollTop] of Object.entries(this.positions)) {
      if (!key.startsWith(prefix) || !scrollTop) continue;

      const className = CSS.escape(key.slice(prefix.length));
      const containers = [...adventuresWindow.querySelectorAll(`.${className}`)];
      const container = containers.find(
        ({ scrollHeight, clientHeight }) => scrollHeight > clientHeight,
      );

      if (container && Math.abs(container.scrollTop - scrollTop) > 1) {
        container.scrollTop = scrollTop;
      }
    }
  }
}
