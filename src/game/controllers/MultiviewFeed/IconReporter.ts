import { captureItemIcon } from './captureItemIcon';

/** Sends each item's icon once, if the app doesn't have it yet. */
export class IconReporter {
  private readonly handledItems = new Set<number>();

  async report(itemId: number): Promise<void> {
    if (this.handledItems.has(itemId)) return;

    this.handledItems.add(itemId);

    try {
      await this.sendIfNeeded(itemId);
    } catch {
      this.retryOnNextDrop(itemId);
    }
  }

  private async sendIfNeeded(itemId: number): Promise<void> {
    const isNeeded = await window.hunteraMultiview.needsIcon(itemId);

    if (!isNeeded) return;

    const icon = await captureItemIcon(itemId);

    if (icon) window.hunteraMultiview.icon(itemId, icon);
    else this.retryOnNextDrop(itemId);
  }

  private retryOnNextDrop(itemId: number): void {
    this.handledItems.delete(itemId);
  }
}
