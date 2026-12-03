export interface Drop {
  at: number;
  character: string;
  itemId: number;
  name: string;
  count: number;
  /** Unit price in gold; null when the item has none. */
  value: number | null;
  monster: string | null;
  /** Colour of the price rule the item matches. */
  color: string | null;
}

export interface StoredDrop extends Drop {
  id: number;
}

export interface ReportedDrop extends Drop {
  /** How long to show it as a valuable drop; null when it isn't one. */
  alertMs: number | null;
}

export interface DropAlert extends StoredDrop {
  durationMs: number;
}
