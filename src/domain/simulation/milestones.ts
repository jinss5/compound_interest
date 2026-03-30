import type { YearPoint } from './types';

export interface Milestones {
  hit10kYear?: number;
  hit100kYear?: number;
  hit500kYear?: number;
  hit1mYear?: number;
}

export function computeMilestones(points: YearPoint[]): Milestones {
  const milestones: Milestones = {};

  for (const point of points) {
    if (milestones.hit10kYear === undefined && point.totalValue >= 10_000) {
      milestones.hit10kYear = point.year;
    }
    if (milestones.hit100kYear === undefined && point.totalValue >= 100_000) {
      milestones.hit100kYear = point.year;
    }
    if (milestones.hit500kYear === undefined && point.totalValue >= 500_000) {
      milestones.hit500kYear = point.year;
    }
    if (milestones.hit1mYear === undefined && point.totalValue >= 1_000_000) {
      milestones.hit1mYear = point.year;
    }
  }

  return milestones;
}

// Returns the first year where annual growth exceeds annual contributions
export function detectCrossoverYear(points: YearPoint[]): number | undefined {
  for (const point of points) {
    if (point.annualGrowth > point.annualContribution) {
      return point.year;
    }
  }
  return undefined;
}

// Returns the first year where portfolio value >= 2x total invested capital to date
export function detectDoublingYear(points: YearPoint[]): number | undefined {
  for (const point of points) {
    const totalInvestedToDate = point.initialPrincipal + point.cumulativeContributions;
    if (totalInvestedToDate > 0 && point.totalValue >= totalInvestedToDate * 2) {
      return point.year;
    }
  }
  return undefined;
}
