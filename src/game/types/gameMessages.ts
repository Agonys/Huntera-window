import type { Creature, GameItem, MapPosition } from './gameState';

/** The server messages we react to. */
export type GameMessage =
  | { type: 'loot-drop'; item?: GameItem }
  | { type: 'loot-add'; item?: GameItem }
  | { type: 'loot-remove'; uid: number }
  | { type: 'loot-update'; slots?: (GameItem | null)[] }
  | { type: 'creature-appear'; creature?: Creature }
  | { type: 'creature-resync'; creatures?: Creature[] }
  | { type: 'instance-enter'; creatures?: Creature[] }
  | { type: 'creature-hit'; targetId: number }
  | { type: 'creature-health'; id: number; healthPercent: number }
  | { type: 'creature-disappear'; id: number }
  | { type: 'creature-move'; id: number; to: MapPosition }
  | { type: 'creature-say'; id: number; kind: string; itemId?: number }
  | { type: 'experience-gain'; playerId: number; value: number }
  | { type: 'inventory-delta'; gold?: number }
  | { type: 'player-inventory'; gold?: number }
  | { type: 'player-vitals' }
  | { type: 'player-stats' }
  | { type: 'hunt-analyzer-update' };
