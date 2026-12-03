export interface RecentFlag {
  readonly isActive: boolean;
  mark: () => void;
}

/** A flag that stays active for a while after `mark()`. */
export function createRecentFlag(durationMs: number): RecentFlag {
  let markedAt = 0;

  return {
    get isActive() {
      return markedAt !== 0 && Date.now() - markedAt < durationMs;
    },

    mark() {
      markedAt = Date.now();
    },
  };
}
