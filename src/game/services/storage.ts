import {
  STORAGE_PREFIX,
  type REMOVED_STORAGE_KEYS,
  type STORAGE_KEYS,
} from '../../config/storageKeys';

type ValueOf<T> = T[keyof T];
type StorageKey = ValueOf<typeof STORAGE_KEYS>;
type RemovedStorageKey = (typeof REMOVED_STORAGE_KEYS)[number];

// Storage can be blocked or full: every access is guarded.
export const storage = {
  get<T>(key: StorageKey, fallback: T): T {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + key);

      return saved === null ? fallback : JSON.parse(saved);
    } catch {
      return fallback;
    }
  },

  set(key: StorageKey, value: unknown): void {
    storage.setGameValue(STORAGE_PREFIX + key, JSON.stringify(value));
  },

  remove(key: RemovedStorageKey): void {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      // Nothing to clean up then.
    }
  },

  /** For keys the game itself reads: no prefix, raw text. */
  setGameValue(fullKey: string, text: string): void {
    try {
      localStorage.setItem(fullKey, text);
    } catch {
      // The value lasts until the page reloads.
    }
  },

  createDebouncedSave(key: StorageKey, getValue: () => unknown, delayMs: number): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined;

    return () => {
      clearTimeout(timer);
      timer = setTimeout(() => storage.set(key, getValue()), delayMs);
    };
  },
};
