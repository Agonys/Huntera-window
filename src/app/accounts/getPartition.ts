/** @see docs/decisions/app/accounts-and-places.md */
export function getPartition(account: number): string {
  return `persist:slot${account + 1}`;
}
