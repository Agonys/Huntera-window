import { PRICE_RULES } from '../../config/game';
import { STORAGE_KEYS } from '../../config/storageKeys';
import type { PriceRule, PriceState } from '../types';
import { storage } from './storage';

type SavedRule = Omit<PriceRule, 'id'> & { id?: string };
type SavedState = Partial<Omit<PriceState, 'rules'>> & { rules?: SavedRule[] };
type ChangeListener = () => void;

const changeListeners = new Set<ChangeListener>();

export function createRuleId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function loadState(): PriceState {
  const saved = storage.get<SavedState | null>(STORAGE_KEYS.PRICE_RULES, null);
  const rules: SavedRule[] = saved?.rules ?? [PRICE_RULES.DEFAULT_RULE];

  return {
    rules: rules.map((rule) => ({ ...rule, id: rule.id ?? createRuleId() })),
    alert: { ...PRICE_RULES.DEFAULT_ALERT, ...saved?.alert },
    open: !!saved?.open,
    pos: saved?.pos ?? null,
  };
}

export const priceState = loadState();

/** Saves without telling anyone (window position, …). */
export const savePriceState = storage.createDebouncedSave(
  STORAGE_KEYS.PRICE_RULES,
  () => priceState,
  PRICE_RULES.SAVE_DELAY_MS,
);

export function onPricesChanged(listener: ChangeListener): void {
  changeListeners.add(listener);
}

export function notifyPricesChanged(): void {
  savePriceState();

  for (const listener of changeListeners) listener();
}

/** The first rule that matches. An item without a price only matches a rule without a minimum. */
export function findPriceRule(value: number | null | undefined): PriceRule | null {
  const rules = priceState.rules.filter(({ color }) => color);

  if (typeof value !== 'number') return rules.find(({ min }) => min == null) ?? null;

  const rule = rules.find(({ min, max }) => value >= (min ?? 0) && value <= (max ?? Infinity));

  return rule ?? null;
}

/** The rule the alert threshold follows, if it still exists. */
export function findAlertRule(): PriceRule | null {
  const { ruleId } = priceState.alert;

  return priceState.rules.find(({ id }) => id === ruleId) ?? null;
}

export function getAlertThreshold(): number {
  const rule = findAlertRule();

  return (rule ? rule.min : priceState.alert.threshold) ?? 0;
}
