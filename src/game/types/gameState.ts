import type { GameMessage } from './gameMessages';

// See docs/decisions/tweaks/game-types.md

export interface GameItem {
  uid: number;
  itemId: number;
  count: number;
  name: string;
  weight?: number;
}

export interface Inventory {
  gold: number;
  slots?: (GameItem | null)[];
  satchel?: (GameItem | null)[];
  equipment?: Record<string, GameItem | null>;
}

export interface AnalyzerValue {
  mode: 'npc' | 'auction' | 'custom';
  value?: number;
}

export interface HuntAnalyzer {
  startedAt: number;
  experience: number;
  loot?: { itemId: number; count: number }[];
  lootValue: number;
  waste: number;
}

export interface PlayerStats {
  level: number;
  experience: number;
  experienceNeeded: number;
  health: number;
  maxHealth: number;
  healthRegen: number;
  mana: number;
  maxMana: number;
  manaRegen: number;
  capacity?: number;
  staminaMs?: number;
  vocation?: string;
}

/** A tile on the map: `z` is the floor. */
export interface MapPosition {
  x: number;
  y: number;
  z: number;
}

export interface Creature {
  id: number;
  kind: string;
  name: string;
  vocation?: string;
  healthPercent?: number;
  position?: MapPosition;
}

export interface Monster {
  name: string;
  maxHealth?: number;
  loot: { itemId: number }[];
}

export interface ReportItem {
  name?: string;
  count: number;
  value: number;
}

export interface GameSocket {
  status?: () => string;
  playerName?: () => string | null;
  messages$: {
    subscribe: (listener: (message: GameMessage | undefined) => void) => unknown;
  };
}

export type DispatchRoute = 'sell' | 'depot' | 'guild';

export interface HuntLoot {
  itemId: number;
  name: string;
}

export interface Hunt {
  id: string;
  name: string;
  loot?: HuntLoot[];
}

/** One item in the game's loot codes. */
export interface LootConfigEntry {
  itemId: number;
  autoLoot: boolean;
  destination: DispatchRoute | null;
}

/** The parts of the game's state service we use. */
export interface GameState {
  socket: GameSocket;
  inventory?: () => Inventory | null;
  loot?: () => (GameItem | null)[];
  huntReport?: () => { report?: { loot?: ReportItem[]; supplies?: ReportItem[] } } | null;
  analyzerValues?: () => Map<number, AnalyzerValue>;
  npcSellPrices?: () => Map<number, number>;
  quickSellItemIds: () => Set<number>;
  dispatchRoutes: () => Map<number, DispatchRoute>;
  playerStats?: () => PlayerStats | null;
  myPlayerId?: () => number | null;
  creature?: (creatureId: number) => Creature | undefined;
  snapshotRoster?: () => Creature[];
  cyclopediaCatalog?: () => { monsters?: Monster[] } | null;
  huntAnalyzer?: () => HuntAnalyzer | null;
  huntSessionStartedAt?: () => number | null;
  huntCatalog?: () => Hunt[];
  /** Rows deselected in the loot list: not picked up. */
  autoLootDisabledItemIds?: () => Set<number>;
  instance?: () => { scenarioId?: string } | null;
  inHunt?: () => boolean;
  inDailyBoss?: () => boolean;
  inBossRun?: () => boolean;
  inArena?: () => boolean;
  inRaid?: () => boolean;
  death?: () => unknown;
  configureQuickSellItem: (itemId: number, enabled: boolean, route?: DispatchRoute) => void;
  /** What the game's Import sends: one message for the whole list. */
  importLootConfig?: (entries: LootConfigEntry[]) => void;
}
