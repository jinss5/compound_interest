import type { VariableScenarioPreset } from './types';

// 50-year return sequences for each preset scenario
// Values represent annual percentage returns (e.g., 5 = 5%)
const CONSERVATIVE_RETURNS: number[] = [
  4, 5, 3, 6, 4, 2, 5, 4, 6, 3,
  5, 4, 3, 5, 6, 4, 3, 5, 4, 6,
  3, 5, 4, 6, 4, 5, 3, 6, 4, 5,
  4, 3, 5, 6, 4, 5, 3, 4, 6, 5,
  4, 5, 3, 6, 5, 4, 3, 5, 4, 6,
];

const AVERAGE_RETURNS: number[] = [
  8, 6, 10, 7, 9, 12, 5, 8, 11, 7,
  9, 6, 10, 8, 7, 11, 9, 6, 10, 8,
  7, 9, 11, 6, 8, 10, 7, 9, 6, 11,
  8, 10, 7, 9, 6, 8, 11, 7, 9, 10,
  8, 6, 9, 11, 7, 8, 10, 6, 9, 8,
];

const AGGRESSIVE_RETURNS: number[] = [
  12, -8, 18, 7, 15, 22, -5, 14, 10, 20,
  -12, 16, 25, 8, 18, -6, 14, 20, 12, -10,
  18, 24, 7, 15, -8, 20, 14, 10, 22, -5,
  16, 12, 20, -8, 18, 25, 7, 14, -6, 20,
  15, 10, 22, -10, 18, 12, 20, 8, -8, 16,
];

export const PRESET_SCENARIOS: Record<
  Exclude<VariableScenarioPreset, 'custom'>,
  number[]
> = {
  conservative: CONSERVATIVE_RETURNS,
  average: AVERAGE_RETURNS,
  aggressive: AGGRESSIVE_RETURNS,
};

export const PRESET_SCENARIO_LABELS: Record<
  Exclude<VariableScenarioPreset, 'custom'>,
  string
> = {
  conservative: 'Conservative (~4–5% avg)',
  average: 'Average (~8% avg)',
  aggressive: 'Aggressive (~10% avg, volatile)',
};

export function getPresetReturns(
  preset: Exclude<VariableScenarioPreset, 'custom'>
): number[] {
  return PRESET_SCENARIOS[preset];
}

export function getAnnualReturnForYear(
  yearIndex: number,
  preset: Exclude<VariableScenarioPreset, 'custom'>
): number {
  const returns = PRESET_SCENARIOS[preset];
  // Cycle deterministically if beyond array length
  return returns[yearIndex % returns.length];
}
