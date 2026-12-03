import type { GameMessage } from './gameMessages';

// See docs/decisions/tweaks/game-types.md

export interface GameItem {
  uid: number;
  itemId: number;
  count: number;
  name: string;
  weight?: number;
  sellLocked?: boolean;
  bound?: boolean;
  imbuements?: unknown;
  tier?: number;
}

export interface Inventory {
  gold: number;
  slots?: (GameItem | null)[];
  satchel?: (GameItem | null)[];
  equipment?: Record<string, GameItem | null>;
}

export interface Shop {
  offers: { itemId: number; sellPrice: number | null }[];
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

export interface Creature {
  id: number;
  kind: string;
  name: string;
  vocation?: string;
}

export interface Monster {
  name: string;
  loot: { itemId: number }[];
}

export interface ReportItem {
  name?: string;
  count: number;
  value: number;
}

export interface Subscription {
  unsubscribe: () => void;
}

export interface GameSocket {
  socket?: WebSocket | null;
  send: (message: unknown) => void;
  status?: () => string;
  playerName?: () => string | null;
  messages$: {
    subscribe: (listener: (message: GameMessage | undefined) => void) => Subscription;
  };
}

export type DispatchRoute = 'sell' | 'depot' | 'guild';

/** The parts of the game's state service we use. */
export interface GameState {
  socket: GameSocket;
  inventory?: () => Inventory | null;
  shop?: () => Shop | null;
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
  huntCatalog?: () => { id: string; name: string }[];
  instance?: () => { scenarioId?: string } | null;
  inHunt?: () => boolean;
  inDailyBoss?: () => boolean;
  inBossRun?: () => boolean;
  inArena?: () => boolean;
  inRaid?: () => boolean;
  death?: () => unknown;
  configureQuickSellItem: (itemId: number, enabled: boolean, route?: DispatchRoute) => void;
  sellShopItem: (itemId: number, amount: number) => void;
}
