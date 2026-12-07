import { WINDOW_POSITIONS } from '../../../config/game';
import type { WindowSpots } from '../../../shared/types';
import { BaseController } from '../../core';
import { domObserver, viewSettings } from '../../services';
import { placeWindow, readSpot } from './windowSpot';

const HEADER_SELECTOR = 'header';
const CONTROL_SELECTOR = 'button, input, select, a';

interface Drag {
  element: HTMLElement;
  name: string;
  left: number;
  top: number;
}

function isOpen(element: HTMLElement): boolean {
  return !element.hidden && element.offsetParent !== null;
}

/**
 * Windows the game forgets open where they were left, the same in every game view.
 * @see docs/decisions/tweaks/window-positions.md
 */
export class WindowPositionsController extends BaseController {
  readonly name = 'windowPositions';

  private readonly smallScreen = matchMedia(WINDOW_POSITIONS.SMALL_SCREEN_QUERY);
  private readonly openWindows = new WeakSet<HTMLElement>();
  private readonly restoreTimers = new Map<HTMLElement, number[]>();
  private spots: WindowSpots = {};
  private drag: Drag | null = null;

  init(): void {
    window.hunteraMultiview.onWindowSpots((spots) => {
      this.spots = spots;
    });

    domObserver.onChangedFrame(() => this.findOpenedWindows());
    document.addEventListener('pointerdown', this.handlePointerDown, true);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('resize', () => this.placeOpenWindows());
  }

  private isEnabled(): boolean {
    return viewSettings.current.rememberWindowPositions && !this.smallScreen.matches;
  }

  private *trackedWindows(): Generator<[HTMLElement, string]> {
    for (const name of WINDOW_POSITIONS.WINDOWS) {
      for (const element of document.querySelectorAll<HTMLElement>(`section.${name}`)) {
        yield [element, name];
      }
    }
  }

  private findOpenedWindows(): void {
    for (const [element, name] of this.trackedWindows()) {
      if (!isOpen(element)) {
        this.openWindows.delete(element);
        continue;
      }

      if (this.openWindows.has(element)) continue;

      this.openWindows.add(element);
      this.restore(element, name);
    }
  }

  private restore(element: HTMLElement, name: string): void {
    this.cancelRestore(element);

    const timers = WINDOW_POSITIONS.RESTORE_AT_MS.map((delayMs) =>
      window.setTimeout(() => this.place(element, name), delayMs),
    );

    this.restoreTimers.set(element, timers);
  }

  private cancelRestore(element: HTMLElement): void {
    for (const timer of this.restoreTimers.get(element) ?? []) clearTimeout(timer);

    this.restoreTimers.delete(element);
  }

  private place(element: HTMLElement, name: string): void {
    const spot = this.spots[name];

    if (!spot || !this.isEnabled() || !isOpen(element) || this.drag?.element === element) return;

    placeWindow(element, spot);
  }

  /**
   * The view changed size: keep each window at its distance from the map's edges. The map
   * resizes after the view, and the game then moves windows it saves to its own pixels, so this
   * places them a few times, like after opening.
   */
  private placeOpenWindows(): void {
    for (const [element, name] of this.trackedWindows()) {
      if (isOpen(element)) this.restore(element, name);
    }
  }

  private findTrackedWindow(target: Element): [HTMLElement, string] | null {
    for (const [element, name] of this.trackedWindows()) {
      if (element.contains(target)) return [element, name];
    }

    return null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    const target = event.target;

    if (!(target instanceof Element) || event.button !== 0) return;
    if (!target.closest(HEADER_SELECTOR) || target.closest(CONTROL_SELECTOR)) return;

    const found = this.findTrackedWindow(target);

    if (!found) return;

    const [element, name] = found;
    const { left, top } = element.getBoundingClientRect();

    // A window you pick up stays where you put it.
    this.cancelRestore(element);
    this.drag = { element, name, left, top };
  };

  private readonly handlePointerUp = (): void => {
    const drag = this.drag;

    if (!drag) return;

    this.drag = null;

    // After the game has written its own last move.
    requestAnimationFrame(() => this.saveIfMoved(drag));
  };

  private saveIfMoved({ element, name, left, top }: Drag): void {
    const rect = element.getBoundingClientRect();
    const moved = Math.max(Math.abs(rect.left - left), Math.abs(rect.top - top));

    if (moved < WINDOW_POSITIONS.MIN_MOVE_PX || !this.isEnabled() || !isOpen(element)) return;

    const spot = readSpot(element);

    this.spots = { ...this.spots, [name]: spot };
    window.hunteraMultiview.saveWindowSpot(name, spot);
  }
}
