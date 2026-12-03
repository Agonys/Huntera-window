export const PROMOTION_LEVEL = 20;

export const UNKNOWN_VOCATION_NAME = 'Rookie';

export const VOCATION_NAMES: Record<string, { base: string; promoted: string }> = {
  knight: { base: 'Knight', promoted: 'Elite Knight' },
  paladin: { base: 'Paladin', promoted: 'Royal Paladin' },
  sorcerer: { base: 'Sorcerer', promoted: 'Master Sorcerer' },
  druid: { base: 'Druid', promoted: 'Elder Druid' },
};
