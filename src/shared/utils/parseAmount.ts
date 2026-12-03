const MULTIPLIERS: Record<string, number> = {
  '': 1,
  k: 1e3,
  kk: 1e6,
  m: 1e6,
};

/** "1000", "1_000", "1.5k", "2kk", "3m" → number; empty → null; anything else → NaN. */
export function parseAmount(text: string): number | null {
  const compact = text
    .trim()
    .toLowerCase()
    .replace(/[\s_,]/g, '');

  if (!compact) return null;

  const match = compact.match(/^(\d+(?:\.\d+)?)(k{0,2}|m)$/);

  if (!match) return NaN;

  return parseFloat(match[1]) * MULTIPLIERS[match[2]];
}
