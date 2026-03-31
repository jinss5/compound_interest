'use client';

import type { TooltipProps } from 'recharts';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatPercent } from '@/lib/formatters/percentage';

type ValueType = number | string | Array<number | string>;
type NameType = string;

export function ChartTooltip({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) {
  if (!active || !payload || payload.length === 0) return null;

  // The stacked area gives us cumulative data keyed per area
  // We need to read from the raw data point
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-md p-3 text-xs min-w-[180px]" style={{ background: 'white' }}>
      <p className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Year {label}</p>
      <div className="flex flex-col gap-1">
        <Row
          label="Portfolio Value"
          value={formatCurrency(point.totalValue)}
          bold
        />
        <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
        <Row label="Initial Principal" value={formatCurrency(point.initialPrincipal)} />
        <Row
          label="Contributions"
          value={formatCurrency(point.cumulativeContributions)}
        />
        <Row
          label="Growth"
          value={formatCurrency(point.cumulativeGrowth)}
        />
        {point.effectiveAnnualReturn !== undefined && (
          <>
            <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
            <Row
              label="Return Assumption"
              value={formatPercent(point.effectiveAnnualReturn)}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className={bold ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}>
        {label}
      </span>
      <span className={bold ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}>
        {value}
      </span>
    </div>
  );
}
