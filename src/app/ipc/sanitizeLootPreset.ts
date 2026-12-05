import { LOOT_PRESETS, MESSAGE_LIMITS } from '../../config/app';
import type { LootDestination, LootPreset, LootRule, NewLootPreset } from '../../shared/types';
import { toName, toNumberOrNull } from './sanitize';

type Unchecked<T> = { [K in keyof T]?: unknown };

const DESTINATIONS: readonly LootDestination[] = ['sell', 'depot', 'guild'];
const HUNT_ID = /^[\w-]{1,64}$/;

function toDestination(value: unknown): LootDestination | null {
  return DESTINATIONS.find((destination) => destination === value) ?? null;
}

function sanitizeRule(value: unknown): LootRule | null {
  if (!value || typeof value !== 'object') return null;

  const rule = value as Unchecked<LootRule>;

  if (typeof rule.itemId !== 'number' || !Number.isInteger(rule.itemId)) return null;

  return {
    itemId: rule.itemId,
    name: String(rule.name ?? rule.itemId).slice(0, MESSAGE_LIMITS.ITEM_NAME_LENGTH),
    autoLoot: rule.autoLoot !== false,
    destination: toDestination(rule.destination),
  };
}

function sanitizeRules(value: unknown): LootRule[] {
  if (!Array.isArray(value)) return [];

  const rules = value.slice(0, LOOT_PRESETS.MAX_RULES).map(sanitizeRule);
  const seen = new Set<number>();

  return rules.filter((rule): rule is LootRule => {
    if (!rule || seen.has(rule.itemId)) return false;
    seen.add(rule.itemId);
    return true;
  });
}

/** What a game view sends when it saves; null when it isn't a preset. */
export function sanitizeNewLootPreset(message: unknown): NewLootPreset | null {
  if (!message || typeof message !== 'object') return null;

  const preset = message as Unchecked<NewLootPreset>;

  if (typeof preset.huntId !== 'string' || !HUNT_ID.test(preset.huntId)) return null;

  const rules = sanitizeRules(preset.rules);

  if (rules.length === 0) return null;

  return {
    huntId: preset.huntId,
    huntName: toName(preset.huntName ?? preset.huntId),
    character: toName(preset.character ?? ''),
    rules,
  };
}

/** A preset read back from the file. */
export function sanitizeLootPreset(value: unknown): LootPreset | null {
  const preset = sanitizeNewLootPreset(value);

  if (!preset) return null;

  const { id, savedAt } = value as Unchecked<LootPreset>;

  if (typeof id !== 'string' || !id) return null;

  return {
    id: id.slice(0, MESSAGE_LIMITS.NAME_LENGTH),
    savedAt: toNumberOrNull(savedAt) ?? 0,
    ...preset,
  };
}
