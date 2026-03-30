import type { SimulatorInputs } from '@/domain/simulation/types';

export const DEFAULT_INPUTS: SimulatorInputs = {
  initialInvestment: 10_000,
  annualReturnRate: 8,
  recurringContribution: 500,
  timeHorizonYears: 30,
  compoundingFrequency: 'monthly',
  contributionFrequency: 'monthly',
  rateMode: 'fixed',
  variableScenarioPreset: 'average',
  inflationEnabled: false,
  annualInflationRate: 2.5,
  startingDelayMonths: 0,
  contributionStepUpEnabled: false,
  annualContributionStepUpRate: 3,
};
