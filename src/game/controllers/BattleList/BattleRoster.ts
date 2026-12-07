import { BATTLE_LIST } from '../../../config/game';
import type { Creature, GameMessage, MapPosition } from '../../types';

const MONSTER_KIND = 'monster';
const FULL_HEALTH_PERCENT = 100;

export interface BattleEntry {
  id: number;
  name: string;
  healthPercent: number;
  position: MapPosition | null;
}

function isInView(position: MapPosition | null, center: MapPosition | null): boolean {
  if (!position || !center) return true;

  return (
    position.z === center.z &&
    Math.abs(position.x - center.x) <= BATTLE_LIST.VIEW_HALF_WIDTH_TILES &&
    Math.abs(position.y - center.y) <= BATTLE_LIST.VIEW_HALF_HEIGHT_TILES
  );
}

/**
 * The monsters the server tells about, with their health and place. The server tells about
 * more than the screen shows (other floors, further away): `getSorted` keeps what's in view.
 * @see docs/decisions/tweaks/battle-list.md
 */
export class BattleRoster {
  private readonly entries = new Map<number, BattleEntry>();
  private myPosition: MapPosition | null = null;

  constructor(private readonly getMyId: () => number | null | undefined) {}

  /** Whether the list may have changed. */
  handle(message: GameMessage | undefined): boolean {
    switch (message?.type) {
      case 'creature-appear':
        return this.add(message.creature);

      case 'creature-resync':
      case 'instance-enter':
        this.reset(message.creatures);
        return true;

      case 'creature-move':
        return this.move(message.id, message.to);

      case 'creature-health':
        return this.setHealth(message.id, message.healthPercent);

      case 'creature-disappear':
        return this.entries.delete(message.id);

      default:
        return false;
    }
  }

  reset(creatures: Creature[] | undefined): void {
    this.entries.clear();

    for (const creature of creatures ?? []) this.add(creature);
  }

  /** In view, most health first; the same health by name, then by who came first. */
  getSorted(): BattleEntry[] {
    return [...this.entries.values()]
      .filter(({ position }) => isInView(position, this.myPosition))
      .sort(
        (first, second) =>
          second.healthPercent - first.healthPercent ||
          first.name.localeCompare(second.name) ||
          first.id - second.id,
      );
  }

  private add(creature: Creature | undefined): boolean {
    if (!creature) return false;

    if (creature.id === this.getMyId()) {
      this.myPosition = creature.position ?? null;
      return true;
    }

    if (creature.kind !== MONSTER_KIND) return false;

    const healthPercent = creature.healthPercent ?? FULL_HEALTH_PERCENT;

    if (healthPercent <= 0) return this.entries.delete(creature.id);

    this.entries.set(creature.id, {
      id: creature.id,
      name: creature.name,
      healthPercent,
      position: creature.position ?? null,
    });

    return true;
  }

  private move(creatureId: number, position: MapPosition): boolean {
    if (creatureId === this.getMyId()) {
      this.myPosition = position;
      return true;
    }

    const entry = this.entries.get(creatureId);

    if (!entry) return false;

    entry.position = position;

    return true;
  }

  private setHealth(creatureId: number, healthPercent: number): boolean {
    const entry = this.entries.get(creatureId);

    if (!entry) return false;
    if (healthPercent <= 0) return this.entries.delete(creatureId);
    if (entry.healthPercent === healthPercent) return false;

    entry.healthPercent = healthPercent;

    return true;
  }
}
