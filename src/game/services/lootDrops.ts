import type { GameItem, GameMessage } from '../types';
import { game } from './gameConnection';
import { logger } from './logger';

export type DropPlace = 'looted' | 'session';

type DropListener = (item: GameItem, count: number, place: DropPlace) => void;

/** @see docs/decisions/tweaks/loot-drops.md */
class LootDrops {
  private readonly listeners: DropListener[] = [];
  private readonly sessionCounts = new Map<number, number>();
  private isStarted = false;

  onDrop(listener: DropListener): void {
    this.listeners.push(listener);
    this.start();
  }

  private start(): void {
    if (this.isStarted) return;

    this.isStarted = true;

    game.onReady((gameState) => {
      this.countSessionLoot(gameState.loot?.() ?? []);
      gameState.socket.messages$.subscribe((message) => this.handleMessage(message));
    });
  }

  private handleMessage(message: GameMessage | undefined): void {
    switch (message?.type) {
      case 'loot-drop':
        this.emit(message.item, message.item?.count ?? 1, 'looted');
        break;

      case 'loot-add':
        this.handleSessionItem(message.item);
        break;

      case 'loot-remove':
        this.sessionCounts.delete(message.uid);
        break;

      case 'loot-update':
        this.sessionCounts.clear();
        this.countSessionLoot(message.slots ?? []);
        break;
    }
  }

  private handleSessionItem(item: GameItem | undefined): void {
    if (!item) return;

    const previousCount = this.sessionCounts.get(item.uid) ?? 0;
    const newCount = item.count ?? 1;

    this.sessionCounts.set(item.uid, newCount);
    this.emit(item, newCount - previousCount, 'session');
  }

  private countSessionLoot(items: (GameItem | null)[]): void {
    for (const item of items) {
      if (item) this.sessionCounts.set(item.uid, item.count ?? 1);
    }
  }

  private emit(item: GameItem | undefined, count: number, place: DropPlace): void {
    if (!item || count <= 0) return;

    for (const listener of this.listeners) {
      try {
        listener(item, count, place);
      } catch (error) {
        logger.warn('drop listener failed', error);
      }
    }
  }
}

export const lootDrops = new LootDrops();
