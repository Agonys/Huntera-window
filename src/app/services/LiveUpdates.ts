import { LIVE_UPDATES } from '../../config/app';
import { CHANNELS } from '../../shared/channels';
import type { LiveUpdate, StoredDrop } from '../../shared/types';
import { appState } from '../state';
import type { DropStore } from './DropStore';

/** Sends the Live tab what's new, in batches, and only while the tab is open. */
export class LiveUpdates {
  private newDrops: StoredDrop[] = [];
  private newIconIds: number[] = [];
  private updateTimer: NodeJS.Timeout | null = null;
  private charactersTimer: NodeJS.Timeout | null = null;

  constructor(private readonly dropStore: DropStore) {}

  addDrop(drop: StoredDrop): void {
    this.newDrops.push(drop);
    this.scheduleUpdate();
  }

  addIcon(itemId: number): void {
    this.newIconIds.push(itemId);
    this.scheduleUpdate();
  }

  scheduleUpdate(): void {
    if (!this.isLiveOpen()) {
      this.clearNew();
      return;
    }

    this.updateTimer ??= setTimeout(() => this.sendUpdate(false), LIVE_UPDATES.DROPS_INTERVAL_MS);
  }

  scheduleCharacters(): void {
    if (!this.isLiveOpen()) return;

    this.charactersTimer ??= setTimeout(
      () => this.sendCharacters(),
      LIVE_UPDATES.CHARACTERS_INTERVAL_MS,
    );
  }

  sendEverything(): void {
    if (!this.isLiveOpen()) {
      this.clearNew();
      return;
    }

    this.sendUpdate(true);
  }

  private sendUpdate(full: boolean): void {
    if (this.updateTimer) clearTimeout(this.updateTimer);

    this.updateTimer = null;

    if (!this.isLiveOpen()) return;

    const update: LiveUpdate = {
      full,
      drops: full ? this.dropStore.getAll() : this.newDrops,
      oldestDropId: this.dropStore.getOldestId(),
      newIconIds: this.newIconIds,
      characters: this.getCharacters(),
    };

    appState.live?.webContents.send(CHANNELS.LIVE_UPDATE, update);
    this.clearNew();
  }

  private sendCharacters(): void {
    this.charactersTimer = null;

    if (!this.isLiveOpen()) return;

    appState.live?.webContents.send(CHANNELS.LIVE_CHARACTERS, this.getCharacters());
  }

  private isLiveOpen(): boolean {
    return appState.focusedView === 'live' && appState.window !== null;
  }

  private getCharacters(): LiveUpdate['characters'] {
    return appState.slots.map(({ character }) => character);
  }

  private clearNew(): void {
    this.newDrops = [];
    this.newIconIds = [];
  }
}
