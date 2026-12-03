const MULTIPLIERS: Record<string, number> = { k: 1e3, m: 1e6 };

/** The game's short form: "3.27k", "1.2M", "315gp" → gold. */
export function parseGold(text: string | null | undefined): number | null {
  const match = /([\d.,]+)\s*([kKmM]?)/.exec(text ?? '');

  if (!match) return null;

  const [, digits, suffix] = match;
  const amount = parseFloat(digits.replace(/,/g, ''));

  if (!Number.isFinite(amount)) return null;

  return amount * (MULTIPLIERS[suffix.toLowerCase()] ?? 1);
}
