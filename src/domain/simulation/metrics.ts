import type { SimulatorInputs } from './types';
import { getAnnualReturnForYear } from './scenarios';

interface MetricsInput {
  finalPortfolioValue: number;
  initialInvestment: number;
  totalRecurringContributions: number;
  inputs: SimulatorInputs;
}

export interface ComputedMetrics {
  totalPrincipalInvested: number;
  totalGrowthEarned: number;
  roiPercent: number;
  contributionSharePercent: number;
  growthSharePercent: number;
  averageAnnualizedReturnAssumption: number;
}

export function computeMetrics({
  finalPortfolioValue,
  initialInvestment,
  totalRecurringContributions,
  inputs,
}: MetricsInput): ComputedMetrics {
  const totalPrincipalInvested = initialInvestment + totalRecurringContributions;
  const totalGrowthEarned = finalPortfolioValue - totalPrincipalInvested;

  const roiPercent =
    totalPrincipalInvested > 0
      ? (totalGrowthEarned / totalPrincipalInvested) * 100
      : 0;

  const contributionSharePercent =
    finalPortfolioValue > 0
      ? (totalRecurringContributions / finalPortfolioValue) * 100
      : 0;

  const growthSharePercent =
    finalPortfolioValue > 0
      ? (totalGrowthEarned / finalPortfolioValue) * 100
      : 0;

  const averageAnnualizedReturnAssumption = computeAverageReturn(inputs);

  return {
    totalPrincipalInvested,
    totalGrowthEarned,
    roiPercent,
    contributionSharePercent,
    growthSharePercent,
    averageAnnualizedReturnAssumption,
  };
}

function computeAverageReturn(inputs: SimulatorInputs): number {
  if (inputs.rateMode === 'fixed') {
    return inputs.annualReturnRate;
  }

  const preset = inputs.variableScenarioPreset;
  if (preset === 'custom' && inputs.customAnnualReturns) {
    const returns = inputs.customAnnualReturns.slice(0, inputs.timeHorizonYears);
    return returns.length > 0
      ? returns.reduce((a, b) => a + b, 0) / returns.length
      : 0;
  }

  if (preset === 'conservative' || preset === 'average' || preset === 'aggressive') {
    const years = inputs.timeHorizonYears;
    let sum = 0;
    for (let i = 0; i < years; i++) {
      sum += getAnnualReturnForYear(i, preset);
    }
    return years > 0 ? sum / years : 0;
  }

  return inputs.annualReturnRate;
}
