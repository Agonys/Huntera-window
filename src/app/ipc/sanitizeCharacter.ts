import type { Character } from '../../shared/types';
import { toName, toNameOrNull, toNumber, toNumberOrNull } from './sanitize';

type Unchecked<T> = { [K in keyof T]?: unknown };

export function sanitizeCharacter(message: unknown): Character | null {
  if (!message || typeof message !== 'object') return null;

  const character = message as Unchecked<Character>;

  if (typeof character.name !== 'string') return null;

  return {
    name: toName(character.name),
    vocation: toName(character.vocation),
    level: toNumber(character.level),
    percent: toNumber(character.percent),
    health: toNumber(character.health),
    maxHealth: toNumber(character.maxHealth),
    healthRegen: toNumber(character.healthRegen),
    mana: toNumber(character.mana),
    maxMana: toNumber(character.maxMana),
    manaRegen: toNumber(character.manaRegen),
    expHour: toNumberOrNull(character.expHour),
    expEstimated: !!character.expEstimated,
    levelMin: toNumberOrNull(character.levelMin),
    capacity: toNumberOrNull(character.capacity),
    carried: toNumberOrNull(character.carried),
    gold: toNumberOrNull(character.gold),
    loot: toNumberOrNull(character.loot),
    waste: toNumberOrNull(character.waste),
    balance: toNumberOrNull(character.balance),
    balanceEstimated: !!character.balanceEstimated,
    balanceEstimate: toNumberOrNull(character.balanceEstimate),
    unsold: toNumber(character.unsold),
    lootGold: toNumber(character.lootGold),
    lootItems: toNumber(character.lootItems),
    stamina: toNumberOrNull(character.stamina),
    activity: toNameOrNull(character.activity),
    dead: !!character.dead,
    online: !!character.online,
  };
}
