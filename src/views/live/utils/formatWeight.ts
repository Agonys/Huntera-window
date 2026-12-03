const UNITS_PER_OZ = 100;

export function formatWeight(weight: number): string {
  return (weight / UNITS_PER_OZ).toLocaleString('en-US', { maximumFractionDigits: 0 });
}
