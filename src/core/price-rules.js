// Shared price settings (one localStorage entry, `tm-huntera-price-rules`):
//   rules   [{ id, min, max, color }]  inventory slot colouring (price-highlights)
//   alert   { enabled, ruleId, threshold, durationMs }  valuable-drop alerts (drop-alerts)
//   open, pos  the Price highlights window
// Item value comes from inventory.itemValue (Own value → analyzer mode).
import * as storage from './storage.js';

const STORE_KEY = 'tm-huntera-price-rules';

const DEFAULT_RULES = [{ min: 1000, max: 9999, color: '#9ece6a' }];
const DEFAULT_ALERT = { enabled: true, ruleId: null, threshold: 10000, durationMs: 6000 };

export const newRuleId = () => Math.random().toString(36).slice(2, 10);

const saved = storage.get(STORE_KEY, null);

export const priceState = {
  rules: (saved?.rules ?? DEFAULT_RULES).map((r) => ({ ...r, id: r.id ?? newRuleId() })),
  alert: { ...DEFAULT_ALERT, ...saved?.alert },
  open: !!saved?.open,
  pos: saved?.pos ?? null,
};

const persistNow = storage.debounced(STORE_KEY, () => priceState, 250);
const listeners = new Set();

/** Save (debounced) and tell subscribers that rules/alert settings changed. */
export function pricesChanged() {
  persistNow();
  for (const fn of listeners) fn();
}

/** Save without notifying (window position etc.). */
export const persistPrices = persistNow;

export function onPricesChanged(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * First rule matching a unit value. No price at all (e.g. "-" as NPC value):
 * only rules with an empty min match.
 */
export function ruleFor(value) {
  const { rules } = priceState;
  if (typeof value !== 'number') return rules.find((r) => r.color && r.min == null) ?? null;
  return rules.find((r) => r.color && value >= (r.min ?? 0) && value <= (r.max ?? Infinity)) ?? null;
}

/** The rule the drop alert threshold is linked to, if it still exists. */
export function alertRule() {
  const { ruleId } = priceState.alert;
  return ruleId ? priceState.rules.find((r) => r.id === ruleId) ?? null : null;
}

/** Current drop alert threshold in gp: the linked rule's min, or the custom value. */
export function alertThreshold() {
  const rule = alertRule();
  if (rule) return rule.min ?? 0;
  return priceState.alert.threshold ?? 0;
}

/* ---------------- amounts ---------------- */

/** "1000", "1_000", "1 000", "1k", "1.5k", "2kk", "3m" → number; '' → null; junk → NaN. */
export function parseAmount(text) {
  const s = String(text).trim().toLowerCase().replace(/[\s_,]/g, '');
  if (!s) return null;
  const m = s.match(/^(\d+(?:\.\d+)?)(k{0,2}|m)$/);
  if (!m) return NaN;
  const mult = { '': 1, k: 1e3, kk: 1e6, m: 1e6 }[m[2]];
  return Math.round(parseFloat(m[1]) * mult);
}

/** 12345 → "12_345"; null → ''. */
export function formatAmount(n) {
  if (n == null) return '';
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '_');
}
