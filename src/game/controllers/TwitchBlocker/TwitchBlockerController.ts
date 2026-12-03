import { TIMINGS } from '../../../config/game';
import { GAME_STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { domObserver, storage } from '../../services';
import { createRecentFlag, getClosest } from '../../utils';

const WINDOW_SELECTOR = 'section.twitch-window';
const CLOSE_SELECTOR = '.twitch-close';
const OPENERS_SELECTOR = '#nav-twitch, .hud-status-twitch';

/** Closes the Twitch player when it opens without a click on a Twitch button. */
export class TwitchBlockerController extends BaseController {
  readonly name = 'twitchBlocker';

  private readonly recentClick = createRecentFlag(TIMINGS.TWITCH_CLICK_MS);
  private isWaitingForOpen = true;

  init(): void {
    document.addEventListener('pointerdown', this.handlePointerDown, true);
    domObserver.onChange(this.handleChange);
    this.closeUnwanted();
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (getClosest(event, OPENERS_SELECTOR)) this.recentClick.mark();
  };

  private readonly handleChange = (): void => {
    const twitchWindow = this.findWindow();

    if (!twitchWindow) return;

    if (twitchWindow.hidden) {
      this.isWaitingForOpen = true;
      return;
    }

    if (!this.isWaitingForOpen) return;

    this.closeUnwanted();
    this.isWaitingForOpen = twitchWindow.hidden;
  };

  private closeUnwanted(): void {
    const twitchWindow = this.findWindow();

    if (!twitchWindow || twitchWindow.hidden || this.recentClick.isActive) return;

    // Otherwise the game asks before closing.
    storage.setGameValue(GAME_STORAGE_KEYS.TWITCH_CLOSE_ASKED, '1');

    twitchWindow.querySelector<HTMLElement>(CLOSE_SELECTOR)?.click();
  }

  private findWindow(): HTMLElement | null {
    return document.querySelector<HTMLElement>(WINDOW_SELECTOR);
  }
}
