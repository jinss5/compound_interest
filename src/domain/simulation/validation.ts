import type { SimulatorInputs } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof SimulatorInputs, string>>;
}

const RANGES = {
  initialInvestment: { min: 0, max: 100_000_000 },
  annualReturnRate: { min: -100, max: 100 },
  recurringContribution: { min: 0, max: 1_000_000 },
  timeHorizonYears: { min: 1, max: 100 },
  annualInflationRate: { min: 0, max: 50 },
  startingDelayMonths: { min: 0, max: 600 },
  annualContributionStepUpRate: { min: 0, max: 100 },
};

export function validateInputs(inputs: SimulatorInputs): ValidationResult {
  const errors: Partial<Record<keyof SimulatorInputs, string>> = {};

  if (
    !isFinite(inputs.initialInvestment) ||
    inputs.initialInvestment < RANGES.initialInvestment.min ||
    inputs.initialInvestment > RANGES.initialInvestment.max
  ) {
    errors.initialInvestment = `Must be between $${RANGES.initialInvestment.min.toLocaleString()} and $${RANGES.initialInvestment.max.toLocaleString()}`;
  }

  if (
    !isFinite(inputs.annualReturnRate) ||
    inputs.annualReturnRate < RANGES.annualReturnRate.min ||
    inputs.annualReturnRate > RANGES.annualReturnRate.max
  ) {
    errors.annualReturnRate = `Must be between ${RANGES.annualReturnRate.min}% and ${RANGES.annualReturnRate.max}%`;
  }

  if (
    !isFinite(inputs.recurringContribution) ||
    inputs.recurringContribution < RANGES.recurringContribution.min ||
    inputs.recurringContribution > RANGES.recurringContribution.max
  ) {
    errors.recurringContribution = `Must be between $${RANGES.recurringContribution.min} and $${RANGES.recurringContribution.max.toLocaleString()}`;
  }

  if (
    !isFinite(inputs.timeHorizonYears) ||
    !Number.isInteger(inputs.timeHorizonYears) ||
    inputs.timeHorizonYears < RANGES.timeHorizonYears.min ||
    inputs.timeHorizonYears > RANGES.timeHorizonYears.max
  ) {
    errors.timeHorizonYears = `Must be a whole number between ${RANGES.timeHorizonYears.min} and ${RANGES.timeHorizonYears.max}`;
  }

  if (inputs.inflationEnabled && inputs.annualInflationRate != null) {
    if (
      !isFinite(inputs.annualInflationRate) ||
      inputs.annualInflationRate < RANGES.annualInflationRate.min ||
      inputs.annualInflationRate > RANGES.annualInflationRate.max
    ) {
      errors.annualInflationRate = `Must be between ${RANGES.annualInflationRate.min}% and ${RANGES.annualInflationRate.max}%`;
    }
  }

  if (inputs.rateMode === 'variable' && inputs.variableScenarioPreset === 'custom') {
    if (!inputs.customAnnualReturns || inputs.customAnnualReturns.length < inputs.timeHorizonYears) {
      errors.customAnnualReturns = `Custom returns must cover all ${inputs.timeHorizonYears} years`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function clampInput<K extends keyof typeof RANGES>(
  key: K,
  value: number
): number {
  const range = RANGES[key];
  return Math.min(Math.max(value, range.min), range.max);
}

export function normalizeInputs(inputs: SimulatorInputs): SimulatorInputs {
  return {
    ...inputs,
    initialInvestment: Math.max(0, inputs.initialInvestment || 0),
    annualReturnRate: inputs.annualReturnRate ?? 0,
    recurringContribution: Math.max(0, inputs.recurringContribution || 0),
    timeHorizonYears: Math.max(1, Math.round(inputs.timeHorizonYears || 1)),
    startingDelayMonths: Math.max(0, Math.round(inputs.startingDelayMonths || 0)),
    annualInflationRate: Math.max(0, inputs.annualInflationRate || 0),
    annualContributionStepUpRate: Math.max(0, inputs.annualContributionStepUpRate || 0),
  };
}
