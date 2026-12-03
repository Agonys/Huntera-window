export function getPercent(amount: number, max: number): number {
  return max > 0 ? (amount / max) * 100 : 0;
}
