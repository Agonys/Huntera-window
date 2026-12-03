/** 12345 → "12_345"; null → "" */
export function formatAmount(amount: number | null | undefined): string {
  if (amount == null) return '';

  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '_');
}
