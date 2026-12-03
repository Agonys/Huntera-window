export interface CharacterHunt {
  loot: number | null;
  waste: number | null;
  balance: number | null;
  balanceEstimated: boolean;
  balanceEstimate: number | null;
  unsold: number;
}

export interface CharacterRate {
  expHour: number | null;
  expEstimated: boolean;
  levelMin: number | null;
}

/** What one slot's character looks like in the Live tab. Weights are in 1/100 oz. */
export interface Character extends CharacterHunt, CharacterRate {
  name: string;
  vocation: string;
  level: number;
  percent: number;
  health: number;
  maxHealth: number;
  healthRegen: number;
  mana: number;
  maxMana: number;
  manaRegen: number;
  capacity: number | null;
  carried: number | null;
  gold: number | null;
  lootGold: number;
  lootItems: number;
  stamina: number | null;
  activity: string | null;
  dead: boolean;
  online: boolean;
}
