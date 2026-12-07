import { MONSTER_MAX_HEALTH } from '../../data';
import type { Monster } from '../../types';

/** The game's own catalog once it has it (newer), else our copy. */
export function getMaxHealth(name: string, liveMonsters: Monster[] | undefined): number | null {
  const liveMaxHealth = liveMonsters?.find((monster) => monster.name === name)?.maxHealth;

  return liveMaxHealth ?? MONSTER_MAX_HEALTH[name] ?? null;
}
