export function formatGold(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} gp`;
}
