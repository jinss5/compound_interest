'use client';

import type { SimulationResult } from '@/domain/simulation/types';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatPercent } from '@/lib/formatters/percentage';

interface SummaryMetricsGridProps {
  result: SimulationResult;
}

export function SummaryMetricsGrid({ result }: SummaryMetricsGridProps) {
  const {
    finalPortfolioValue,
    totalPrincipalInvested,
    totalRecurringContributions,
    totalGrowthEarned,
    roiPercent,
    contributionSharePercent,
    growthSharePercent,
    averageAnnualizedReturnAssumption,
  } = result;

  return (
    <div className="flex flex-col gap-4">
      {/* Hero metric */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
          Final Portfolio Value
        </p>
        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {formatCurrency(finalPortfolioValue)}
        </p>
      </div>

      {/* Breakdown grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Total Invested"
          value={formatCurrency(totalPrincipalInvested)}
        />
        <MetricCard
          label="Growth Earned"
          value={formatCurrency(totalGrowthEarned)}
          highlight
        />
        <MetricCard
          label="Initial Principal"
          value={formatCurrency(totalPrincipalInvested - totalRecurringContributions)}
        />
        <MetricCard
          label="Recurring Contributions"
          value={formatCurrency(totalRecurringContributions)}
        />
        <MetricCard
          label="Return on Invested Capital"
          value={formatPercent(roiPercent)}
          highlight
        />
        <MetricCard
          label="Avg. Annual Return"
          value={formatPercent(averageAnnualizedReturnAssumption)}
        />
      </div>

      {/* Share breakdown bar */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Portfolio Composition</p>
        <div className="flex rounded overflow-hidden h-5 mb-2" aria-hidden="true">
          <div
            style={{
              width: `${100 - contributionSharePercent - growthSharePercent}%`,
            }}
            className="bg-gray-200 dark:bg-gray-600"
          />
          <div
            style={{ width: `${contributionSharePercent}%` }}
            className="bg-gray-500"
          />
          <div
            style={{ width: `${Math.max(0, growthSharePercent)}%` }}
            className="bg-gray-900"
          />
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-gray-200 dark:bg-gray-600 inline-block" />
            Principal ({formatPercent(100 - contributionSharePercent - growthSharePercent)})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-gray-500 inline-block" />
            Contributions ({formatPercent(contributionSharePercent)})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-gray-900 dark:bg-gray-100 inline-block" />
            Growth ({formatPercent(growthSharePercent)})
          </span>
        </div>
      </div>

      {/* Milestone summary */}
      <MilestoneRow result={result} />
    </div>
  );
}

function MetricCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={[
        'border rounded-lg p-3',
        highlight
          ? 'border-gray-900 dark:border-gray-100 bg-gray-900 dark:bg-gray-100'
          : 'border-gray-200 dark:border-gray-700',
      ].join(' ')}
    >
      <p
        className={[
          'text-xs mb-1',
          highlight ? 'text-gray-400 dark:text-gray-500' : 'text-gray-500 dark:text-gray-400',
        ].join(' ')}
      >
        {label}
      </p>
      <p
        className={[
          'text-base font-semibold',
          highlight ? 'text-white dark:text-gray-900' : 'text-gray-900 dark:text-gray-100',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

function MilestoneRow({ result }: { result: SimulationResult }) {
  const { milestones, crossoverYearGainsExceedContributions, doublingYearFromInvestedCapital } =
    result;

  const items: { label: string; value: string }[] = [];

  if (milestones.hit1mYear !== undefined)
    items.push({ label: '$1M milestone', value: `Year ${milestones.hit1mYear}` });
  if (milestones.hit500kYear !== undefined && milestones.hit1mYear === undefined)
    items.push({ label: '$500K milestone', value: `Year ${milestones.hit500kYear}` });
  if (crossoverYearGainsExceedContributions !== undefined)
    items.push({
      label: 'Growth exceeds contributions',
      value: `Year ${crossoverYearGainsExceedContributions}`,
    });
  if (doublingYearFromInvestedCapital !== undefined)
    items.push({
      label: 'Portfolio doubles invested capital',
      value: `Year ${doublingYearFromInvestedCapital}`,
    });

  if (items.length === 0) return null;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
        Key Milestones
      </p>
      <div className="flex flex-col gap-1.5">
        {items.map((item) => (
          <div key={item.label} className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
