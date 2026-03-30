import type { SimulatorInputs, SimulationResult, YearPoint } from './types';
import { getAnnualReturnForYear } from './scenarios';
import { normalizeInputs } from './validation';
import { computeMilestones, detectCrossoverYear, detectDoublingYear } from './milestones';
import { computeMetrics } from './metrics';

function frequencyToMonths(freq: SimulatorInputs['compoundingFrequency']): number {
  switch (freq) {
    case 'monthly': return 1;
    case 'quarterly': return 3;
    case 'annually': return 12;
  }
}

function getAnnualReturn(inputs: SimulatorInputs, yearIndex: number): number {
  if (inputs.rateMode === 'fixed') {
    return inputs.annualReturnRate;
  }

  const preset = inputs.variableScenarioPreset;
  if (preset === 'custom') {
    const returns = inputs.customAnnualReturns;
    if (returns && yearIndex < returns.length) {
      return returns[yearIndex];
    }
    return 0;
  }

  if (preset === 'conservative' || preset === 'average' || preset === 'aggressive') {
    return getAnnualReturnForYear(yearIndex, preset);
  }

  return inputs.annualReturnRate;
}

export function runSimulation(rawInputs: SimulatorInputs): SimulationResult {
  const inputs = normalizeInputs(rawInputs);

  const totalMonths = inputs.timeHorizonYears * 12;
  const delayMonths = inputs.startingDelayMonths ?? 0;
  const contribIntervalMonths = frequencyToMonths(inputs.contributionFrequency);
  const compoundIntervalMonths = frequencyToMonths(inputs.compoundingFrequency);

  let balance = inputs.initialInvestment;
  let cumulativeContributions = 0;
  let prevYearEndBalance = balance;
  let prevYearEndContributions = 0;

  // Track contribution for step-up
  let currentAnnualContribution = inputs.recurringContribution;
  const stepUpEnabled = inputs.contributionStepUpEnabled ?? false;
  const stepUpRate = (inputs.annualContributionStepUpRate ?? 0) / 100;

  const points: YearPoint[] = [];

  // Track per-year annual growth for crossover detection
  const annualGrowthByYear: number[] = [];
  const annualContribByYear: number[] = [];

  for (let month = 1; month <= totalMonths; month++) {
    const yearIndex = Math.floor((month - 1) / 12); // 0-based year index
    const isInDelay = month <= delayMonths;

    // Apply step-up: update contribution at the start of each new year
    if (!isInDelay && stepUpEnabled && month > 1 && (month - delayMonths - 1) % 12 === 0 && month > delayMonths + 1) {
      currentAnnualContribution = currentAnnualContribution * (1 + stepUpRate);
    }

    // Apply contribution
    if (!isInDelay && month % contribIntervalMonths === 0) {
      balance += currentAnnualContribution;
      cumulativeContributions += currentAnnualContribution;
    }

    // Apply compounding
    if (month % compoundIntervalMonths === 0) {
      const annualReturn = getAnnualReturn(inputs, yearIndex);
      const periodsPerYear = 12 / compoundIntervalMonths;
      const periodRate = annualReturn / 100 / periodsPerYear;
      balance = balance * (1 + periodRate);
    }

    // Record yearly snapshot at year boundary
    if (month % 12 === 0) {
      const currentYear = month / 12;
      const cumulativeGrowth = balance - inputs.initialInvestment - cumulativeContributions;
      const annualContrib = cumulativeContributions - prevYearEndContributions;
      const annualGrowth = balance - prevYearEndBalance - annualContrib;
      const effectiveReturn = getAnnualReturn(inputs, yearIndex);

      annualGrowthByYear.push(annualGrowth);
      annualContribByYear.push(annualContrib);

      points.push({
        year: currentYear,
        totalValue: Math.max(0, balance),
        initialPrincipal: inputs.initialInvestment,
        cumulativeContributions: Math.max(0, cumulativeContributions),
        cumulativeGrowth: cumulativeGrowth,
        annualContribution: annualContrib,
        annualGrowth: annualGrowth,
        effectiveAnnualReturn: effectiveReturn,
      });

      prevYearEndBalance = balance;
      prevYearEndContributions = cumulativeContributions;
    }
  }

  const finalValue = Math.max(0, balance);
  const metrics = computeMetrics({
    finalPortfolioValue: finalValue,
    initialInvestment: inputs.initialInvestment,
    totalRecurringContributions: cumulativeContributions,
    inputs,
  });

  const milestones = computeMilestones(points);
  const crossoverYear = detectCrossoverYear(points);
  const doublingYear = detectDoublingYear(points);

  return {
    points,
    finalPortfolioValue: finalValue,
    totalPrincipalInvested: metrics.totalPrincipalInvested,
    totalRecurringContributions: cumulativeContributions,
    totalGrowthEarned: metrics.totalGrowthEarned,
    roiPercent: metrics.roiPercent,
    contributionSharePercent: metrics.contributionSharePercent,
    growthSharePercent: metrics.growthSharePercent,
    averageAnnualizedReturnAssumption: metrics.averageAnnualizedReturnAssumption,
    milestones,
    crossoverYearGainsExceedContributions: crossoverYear,
    doublingYearFromInvestedCapital: doublingYear,
  };
}
