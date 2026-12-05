export type LootDestination = 'sell' | 'depot' | 'guild';

/** What the game does with one item when it drops. */
export interface LootRule {
  itemId: number;
  name: string;
  /** false: the row is deselected, so the item stays on the ground. */
  autoLoot: boolean;
  /** null: picked up, with nothing else done. */
  destination: LootDestination | null;
}

/** The loot rules one character saved for one hunting place. */
export interface LootPreset {
  id: string;
  huntId: string;
  huntName: string;
  character: string;
  savedAt: number;
  rules: LootRule[];
}

/** What a game view sends: main adds the id and time, and prefers its own name for the character. */
export type NewLootPreset = Pick<LootPreset, 'huntId' | 'huntName' | 'character' | 'rules'>;
