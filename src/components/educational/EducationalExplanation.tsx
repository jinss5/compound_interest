import type { SimulationResult } from '@/domain/simulation/types';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatPercent } from '@/lib/formatters/percentage';

interface EducationalExplanationProps {
  result: SimulationResult;
}

export function EducationalExplanation({ result }: EducationalExplanationProps) {
  const {
    finalPortfolioValue,
    totalPrincipalInvested,
    totalGrowthEarned,
    growthSharePercent,
    crossoverYearGainsExceedContributions,
  } = result;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-sm text-gray-600 dark:text-gray-400 flex flex-col gap-3">
      <p className="font-medium text-gray-900 dark:text-gray-100">How Compound Growth Works</p>

      <p>
        Your portfolio grows to{' '}
        <strong className="text-gray-900 dark:text-gray-100">{formatCurrency(finalPortfolioValue)}</strong>{' '}
        by the end of this simulation. Of that,{' '}
        <strong className="text-gray-900 dark:text-gray-100">{formatCurrency(totalGrowthEarned)}</strong>{' '}
        — or{' '}
        <strong className="text-gray-900 dark:text-gray-100">{formatPercent(growthSharePercent)}</strong> of
        the final balance — was earned purely through compounding, not from money you put in.
      </p>

      <p>
        Compound growth means your returns generate their own returns over time. The longer
        the time horizon, the more this effect accelerates. Your total invested capital was{' '}
        <strong className="text-gray-900 dark:text-gray-100">{formatCurrency(totalPrincipalInvested)}</strong>.
      </p>

      {crossoverYearGainsExceedContributions !== undefined && (
        <p>
          By Year{' '}
          <strong className="text-gray-900 dark:text-gray-100">{crossoverYearGainsExceedContributions}</strong>,
          your annual investment gains exceed your annual contributions — the point where
          compounding starts doing more of the heavy lifting than your deposits.
        </p>
      )}
    </div>
  );
}
