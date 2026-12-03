import { DROP_STORE } from '../../config/app';
import type { Drop, StoredDrop } from '../../shared/types';

/** @see docs/decisions/app/drop-history.md */
export class DropStore {
  private nextId = 1;
  private history: StoredDrop[] = [];
  private buffer: StoredDrop[] = [];

  add(drop: Drop): StoredDrop {
    const storedDrop = { id: this.nextId++, ...drop };

    this.buffer.push(storedDrop);

    if (this.buffer.length >= DROP_STORE.BUFFER_SIZE) {
      this.history = this.history.concat(this.buffer).slice(-DROP_STORE.MAX_DROPS);
      this.buffer = [];
    }

    return storedDrop;
  }

  /** Oldest first. */
  getAll(): StoredDrop[] {
    return this.history.concat(this.buffer);
  }

  getOldestId(): number {
    const oldestDrop = this.history[0] ?? this.buffer[0];

    return oldestDrop?.id ?? this.nextId;
  }
}
