export type Frequency = 'monthly' | 'quarterly' | 'annually';

export type RateMode = 'fixed' | 'variable';

export type VariableScenarioPreset =
  | 'conservative'
  | 'average'
  | 'aggressive'
  | 'custom';

export interface SimulatorInputs {
  initialInvestment: number;
  annualReturnRate: number;
  recurringContribution: number;
  timeHorizonYears: number;
  compoundingFrequency: Frequency;
  contributionFrequency: Frequency;
  rateMode: RateMode;
  variableScenarioPreset?: VariableScenarioPreset;
  customAnnualReturns?: number[];
  inflationEnabled?: boolean;
  annualInflationRate?: number;
  startingDelayMonths?: number;
  contributionStepUpEnabled?: boolean;
  annualContributionStepUpRate?: number;
}

export interface YearPoint {
  year: number;
  totalValue: number;
  initialPrincipal: number;
  cumulativeContributions: number;
  cumulativeGrowth: number;
  annualContribution: number;
  annualGrowth: number;
  effectiveAnnualReturn?: number;
}

export interface SimulationResult {
  points: YearPoint[];
  finalPortfolioValue: number;
  totalPrincipalInvested: number;
  totalRecurringContributions: number;
  totalGrowthEarned: number;
  roiPercent: number;
  contributionSharePercent: number;
  growthSharePercent: number;
  averageAnnualizedReturnAssumption: number;
  milestones: {
    hit10kYear?: number;
    hit100kYear?: number;
    hit500kYear?: number;
    hit1mYear?: number;
  };
  crossoverYearGainsExceedContributions?: number;
  doublingYearFromInvestedCapital?: number;
}
