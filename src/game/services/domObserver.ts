import { logger } from './logger';

type RecordsListener = (records: MutationRecord[]) => void;
type FrameListener = () => void;

const OBSERVED_CHANGES: MutationObserverInit = {
  childList: true,
  subtree: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['hidden', 'class', 'title', 'aria-selected', 'aria-pressed'],
};

/** @see docs/decisions/tweaks/guarded-dom-writes.md */
class DomObserver {
  private readonly recordsListeners = new Set<RecordsListener>();
  private readonly frameListeners = new Set<FrameListener>();
  private observer: MutationObserver | null = null;
  private isFrameQueued = false;

  /** Runs on every DOM change, before the next paint. */
  onChange(listener: RecordsListener): void {
    this.recordsListeners.add(listener);
    this.start();
  }

  /** Runs at most once per animation frame in which something changed. */
  onChangedFrame(listener: FrameListener): void {
    this.frameListeners.add(listener);
    this.start();
  }

  private start(): void {
    if (this.observer) return;

    this.observer = new MutationObserver((records) => this.handleRecords(records));
    this.observer.observe(document.body, OBSERVED_CHANGES);
  }

  private handleRecords(records: MutationRecord[]): void {
    for (const listener of this.recordsListeners) this.run(() => listener(records));

    if (!this.frameListeners.size || this.isFrameQueued) return;

    this.isFrameQueued = true;
    requestAnimationFrame(() => this.handleFrame());
  }

  private handleFrame(): void {
    this.isFrameQueued = false;

    for (const listener of this.frameListeners) this.run(listener);
  }

  private run(listener: () => void): void {
    try {
      listener();
    } catch (error) {
      logger.warn('DOM change listener failed', error);
    }
  }
}

export const domObserver = new DomObserver();
