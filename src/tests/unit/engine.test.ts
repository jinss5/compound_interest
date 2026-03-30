import { describe, it, expect } from 'vitest';
import { runSimulation } from '@/domain/simulation/engine';
import type { SimulatorInputs } from '@/domain/simulation/types';
import { DEFAULT_INPUTS } from '@/features/simulator/constants/defaults';

const BASE: SimulatorInputs = {
  initialInvestment: 10_000,
  annualReturnRate: 8,
  recurringContribution: 500,
  timeHorizonYears: 10,
  compoundingFrequency: 'monthly',
  contributionFrequency: 'monthly',
  rateMode: 'fixed',
};

describe('runSimulation — basic structure', () => {
  it('returns the correct number of year points', () => {
    const result = runSimulation({ ...BASE, timeHorizonYears: 10 });
    expect(result.points).toHaveLength(10);
  });

  it('final year point matches finalPortfolioValue', () => {
    const result = runSimulation(BASE);
    const last = result.points[result.points.length - 1];
    expect(last.totalValue).toBeCloseTo(result.finalPortfolioValue, 2);
  });

  it('year indices start at 1 and increment correctly', () => {
    const result = runSimulation({ ...BASE, timeHorizonYears: 5 });
    result.points.forEach((pt, i) => {
      expect(pt.year).toBe(i + 1);
    });
  });
});

describe('runSimulation — zero cases', () => {
  it('zero initial investment still grows from contributions', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 0,
      recurringContribution: 1000,
    });
    expect(result.finalPortfolioValue).toBeGreaterThan(0);
  });

  it('zero recurring contribution still grows from initial principal', () => {
    const result = runSimulation({ ...BASE, recurringContribution: 0 });
    expect(result.finalPortfolioValue).toBeGreaterThan(BASE.initialInvestment);
  });

  it('zero annual return — final value equals total invested', () => {
    const result = runSimulation({
      ...BASE,
      annualReturnRate: 0,
      recurringContribution: 0,
    });
    expect(result.finalPortfolioValue).toBeCloseTo(BASE.initialInvestment, 0);
    expect(result.totalGrowthEarned).toBeCloseTo(0, 0);
  });

  it('zero initial investment and zero contribution returns zero', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 0,
      recurringContribution: 0,
    });
    expect(result.finalPortfolioValue).toBe(0);
  });
});

describe('runSimulation — fixed return calculation correctness', () => {
  it('pure compound growth without contributions', () => {
    // $10,000 at 12% monthly compounding for 1 year ≈ $10,000 * (1 + 0.01)^12
    const result = runSimulation({
      ...BASE,
      initialInvestment: 10_000,
      annualReturnRate: 12,
      recurringContribution: 0,
      timeHorizonYears: 1,
      compoundingFrequency: 'monthly',
      contributionFrequency: 'monthly',
    });
    const expected = 10_000 * Math.pow(1.01, 12);
    expect(result.finalPortfolioValue).toBeCloseTo(expected, 0);
  });

  it('annual compounding vs monthly compounding produces different results', () => {
    const monthly = runSimulation({
      ...BASE,
      annualReturnRate: 8,
      recurringContribution: 0,
      compoundingFrequency: 'monthly',
    });
    const annually = runSimulation({
      ...BASE,
      annualReturnRate: 8,
      recurringContribution: 0,
      compoundingFrequency: 'annually',
    });
    // Monthly compounding should yield slightly more
    expect(monthly.finalPortfolioValue).toBeGreaterThan(annually.finalPortfolioValue);
  });
});

describe('runSimulation — frequency behavior', () => {
  it('quarterly contribution is 3x monthly contribution amount per 3 months', () => {
    const monthly = runSimulation({
      ...BASE,
      recurringContribution: 500,
      contributionFrequency: 'monthly',
      annualReturnRate: 0,
      timeHorizonYears: 1,
    });
    const quarterly = runSimulation({
      ...BASE,
      recurringContribution: 1500,
      contributionFrequency: 'quarterly',
      annualReturnRate: 0,
      timeHorizonYears: 1,
    });
    // Both invest $6000/year total
    expect(monthly.totalRecurringContributions).toBeCloseTo(6000, 0);
    expect(quarterly.totalRecurringContributions).toBeCloseTo(6000, 0);
  });

  it('annual contribution contributes once per year', () => {
    const result = runSimulation({
      ...BASE,
      recurringContribution: 1200,
      contributionFrequency: 'annually',
      annualReturnRate: 0,
      timeHorizonYears: 3,
    });
    // 3 annual contributions of 1200 = 3600
    expect(result.totalRecurringContributions).toBeCloseTo(3600, 0);
  });
});

describe('runSimulation — negative returns', () => {
  it('handles negative annual return without crash', () => {
    const result = runSimulation({
      ...BASE,
      annualReturnRate: -20,
      recurringContribution: 0,
    });
    expect(result.finalPortfolioValue).toBeGreaterThanOrEqual(0);
    expect(result.finalPortfolioValue).toBeLessThan(BASE.initialInvestment);
  });
});

describe('runSimulation — metrics', () => {
  it('ROI is zero when return is zero', () => {
    const result = runSimulation({
      ...BASE,
      annualReturnRate: 0,
      recurringContribution: 0,
    });
    expect(result.roiPercent).toBeCloseTo(0, 2);
  });

  it('totalPrincipalInvested equals initial + contributions', () => {
    const result = runSimulation(BASE);
    expect(result.totalPrincipalInvested).toBeCloseTo(
      BASE.initialInvestment + result.totalRecurringContributions,
      0
    );
  });

  it('growthSharePercent + contributionSharePercent + principalShare ≈ 100', () => {
    const result = runSimulation(BASE);
    const principalShare =
      ((BASE.initialInvestment) / result.finalPortfolioValue) * 100;
    const total =
      principalShare + result.contributionSharePercent + result.growthSharePercent;
    expect(total).toBeCloseTo(100, 0);
  });
});

describe('runSimulation — milestone detection', () => {
  it('detects $1M milestone with aggressive settings', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 10_000,
      recurringContribution: 1000,
      annualReturnRate: 12,
      timeHorizonYears: 40,
    });
    expect(result.milestones.hit1mYear).toBeDefined();
    expect(result.milestones.hit1mYear!).toBeLessThan(40);
  });

  it('does not detect $1M with small investment and short horizon', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 1000,
      recurringContribution: 100,
      annualReturnRate: 5,
      timeHorizonYears: 10,
    });
    expect(result.milestones.hit1mYear).toBeUndefined();
  });
});

describe('runSimulation — crossover detection', () => {
  it('detects crossover when growth exceeds contributions', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 100_000,
      recurringContribution: 100,
      annualReturnRate: 10,
      timeHorizonYears: 20,
    });
    expect(result.crossoverYearGainsExceedContributions).toBeDefined();
  });
});

describe('runSimulation — doubling detection', () => {
  it('detects doubling year', () => {
    const result = runSimulation({
      ...BASE,
      initialInvestment: 10_000,
      recurringContribution: 0,
      annualReturnRate: 10,
      timeHorizonYears: 20,
    });
    expect(result.doublingYearFromInvestedCapital).toBeDefined();
    // At 10% with no contributions: doubles in roughly 7-8 years (Rule of 72)
    expect(result.doublingYearFromInvestedCapital!).toBeLessThanOrEqual(10);
  });
});

describe('runSimulation — variable return mode', () => {
  it('conservative preset runs without error', () => {
    const result = runSimulation({
      ...BASE,
      rateMode: 'variable',
      variableScenarioPreset: 'conservative',
    });
    expect(result.points).toHaveLength(BASE.timeHorizonYears);
    expect(result.finalPortfolioValue).toBeGreaterThan(0);
  });

  it('aggressive preset may produce negative growth years but non-negative total', () => {
    const result = runSimulation({
      ...BASE,
      rateMode: 'variable',
      variableScenarioPreset: 'aggressive',
      timeHorizonYears: 20,
    });
    expect(result.finalPortfolioValue).toBeGreaterThanOrEqual(0);
  });
});

describe('runSimulation — edge cases', () => {
  it('1-year horizon', () => {
    const result = runSimulation({ ...BASE, timeHorizonYears: 1 });
    expect(result.points).toHaveLength(1);
    expect(result.points[0].year).toBe(1);
  });

  it('100-year horizon completes without crash', () => {
    const result = runSimulation({ ...BASE, timeHorizonYears: 100 });
    expect(result.points).toHaveLength(100);
  });

  it('default inputs produce expected reasonable output', () => {
    const result = runSimulation(DEFAULT_INPUTS);
    expect(result.finalPortfolioValue).toBeGreaterThan(DEFAULT_INPUTS.initialInvestment);
    expect(result.points).toHaveLength(DEFAULT_INPUTS.timeHorizonYears);
  });
});
