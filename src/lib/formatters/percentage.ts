export function formatPercent(value: number, decimals = 1): string {
  if (!isFinite(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatPercentPrecise(value: number): string {
  return formatPercent(value, 2);
}
