import { describe, it, expect } from 'vitest';
import {
  computeMilestones,
  detectCrossoverYear,
  detectDoublingYear,
} from '@/domain/simulation/milestones';
import type { YearPoint } from '@/domain/simulation/types';

function makePoint(
  year: number,
  totalValue: number,
  annualGrowth = 0,
  annualContribution = 1000
): YearPoint {
  return {
    year,
    totalValue,
    initialPrincipal: 10_000,
    cumulativeContributions: annualContribution * year,
    cumulativeGrowth: totalValue - 10_000 - annualContribution * year,
    annualContribution,
    annualGrowth,
  };
}

describe('computeMilestones', () => {
  it('detects $10K milestone', () => {
    const points = [
      makePoint(1, 8_000),
      makePoint(2, 12_000),
    ];
    expect(computeMilestones(points).hit10kYear).toBe(2);
  });

  it('detects $1M milestone', () => {
    const points = [
      makePoint(1, 500_000),
      makePoint(2, 1_200_000),
    ];
    expect(computeMilestones(points).hit1mYear).toBe(2);
  });

  it('returns undefined if milestone not reached', () => {
    const points = [makePoint(1, 5_000), makePoint(2, 8_000)];
    expect(computeMilestones(points).hit100kYear).toBeUndefined();
  });
});

describe('detectCrossoverYear', () => {
  it('detects when growth exceeds contribution', () => {
    const points = [
      makePoint(1, 11_000, 500, 1000),
      makePoint(2, 13_000, 1200, 1000),
    ];
    expect(detectCrossoverYear(points)).toBe(2);
  });

  it('returns undefined when growth never exceeds contributions', () => {
    const points = [
      makePoint(1, 11_000, 100, 1000),
      makePoint(2, 13_000, 200, 1000),
    ];
    expect(detectCrossoverYear(points)).toBeUndefined();
  });
});

describe('detectDoublingYear', () => {
  it('detects when portfolio doubles invested capital', () => {
    // initialPrincipal = 10,000, cumContribs = 1000 * year
    // Year 2: invested = 12,000, value = 25,000 — doubled
    const points = [
      makePoint(1, 12_000, 500, 1000),
      makePoint(2, 25_000, 2000, 1000),
    ];
    expect(detectDoublingYear(points)).toBe(2);
  });

  it('returns undefined if never doubled', () => {
    const points = [makePoint(1, 11_000), makePoint(2, 13_000)];
    expect(detectDoublingYear(points)).toBeUndefined();
  });
});
