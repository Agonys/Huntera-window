/** Negative when `first` is older, 0 when equal, positive when newer. Plain `1.2.3` only. */
export function compareVersions(first: string, second: string): number {
  const firstParts = first.split('.').map(Number);
  const secondParts = second.split('.').map(Number);

  for (let index = 0; index < Math.max(firstParts.length, secondParts.length); index++) {
    const difference = (firstParts[index] ?? 0) - (secondParts[index] ?? 0);

    if (difference) return difference;
  }

  return 0;
}
