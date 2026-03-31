'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { SimulationResult } from '@/domain/simulation/types';
import { formatCurrency, formatCompactCurrency } from '@/lib/formatters/currency';
import { formatPercent } from '@/lib/formatters/percentage';
import { ChartTooltip } from './ChartTooltip';

interface PortfolioGrowthChartProps {
  result: SimulationResult;
}

export function PortfolioGrowthChart({ result }: PortfolioGrowthChartProps) {
  const { points, milestones } = result;

  const milestoneYears = [
    milestones.hit10kYear,
    milestones.hit100kYear,
    milestones.hit500kYear,
    milestones.hit1mYear,
  ].filter((y): y is number => y !== undefined);

  // Crossover line
  const crossoverYear = result.crossoverYearGainsExceedContributions;

  return (
    <div className="flex flex-col gap-3">
      <div className="h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={points}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              tickLine={false}
              axisLine={{ stroke: '#d1d5db' }}
              label={{
                value: 'Year',
                position: 'insideBottomRight',
                offset: -4,
                fontSize: 11,
                fill: '#9ca3af',
              }}
            />
            <YAxis
              tickFormatter={formatCompactCurrency}
              tick={{ fontSize: 11, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
              width={60}
            />
            <Tooltip
              content={<ChartTooltip />}
              wrapperStyle={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}
            />

            {/* Stacked areas — monochrome with opacity levels */}
            <Area
              type="monotone"
              dataKey="initialPrincipal"
              stackId="1"
              stroke="#111827"
              strokeWidth={1}
              fill="#111827"
              fillOpacity={0.12}
              name="Initial Principal"
            />
            <Area
              type="monotone"
              dataKey="cumulativeContributions"
              stackId="1"
              stroke="#374151"
              strokeWidth={1}
              fill="#374151"
              fillOpacity={0.22}
              name="Contributions"
            />
            <Area
              type="monotone"
              dataKey="cumulativeGrowth"
              stackId="1"
              stroke="#111827"
              strokeWidth={2}
              fill="#111827"
              fillOpacity={0.45}
              name="Growth"
            />

            {/* Milestone reference lines */}
            {milestoneYears.map((year) => (
              <ReferenceLine
                key={year}
                x={year}
                stroke="#9ca3af"
                strokeDasharray="4 2"
                strokeWidth={1}
              />
            ))}

            {/* Crossover year */}
            {crossoverYear !== undefined && (
              <ReferenceLine
                x={crossoverYear}
                stroke="#111827"
                strokeDasharray="6 3"
                strokeWidth={1.5}
                label={{
                  value: '↑ Crossover',
                  position: 'top',
                  fontSize: 10,
                  fill: '#374151',
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-gray-600">
        <LegendItem opacity={0.12} label="Initial Principal" />
        <LegendItem opacity={0.35} label="Contributions" />
        <LegendItem opacity={0.57} label="Growth" />
        {crossoverYear !== undefined && (
          <span className="flex items-center gap-1">
            <span
              className="inline-block w-5 border-t border-dashed border-gray-600"
              aria-hidden="true"
            />
            Growth exceeds contributions (Yr {crossoverYear})
          </span>
        )}
      </div>

      {/* Milestone badges */}
      {Object.keys(milestones).length > 0 && (
        <div className="flex flex-wrap gap-2 mt-1">
          {milestones.hit10kYear !== undefined && (
            <MilestoneBadge label="$10K" year={milestones.hit10kYear} />
          )}
          {milestones.hit100kYear !== undefined && (
            <MilestoneBadge label="$100K" year={milestones.hit100kYear} />
          )}
          {milestones.hit500kYear !== undefined && (
            <MilestoneBadge label="$500K" year={milestones.hit500kYear} />
          )}
          {milestones.hit1mYear !== undefined && (
            <MilestoneBadge label="$1M" year={milestones.hit1mYear} />
          )}
        </div>
      )}

      {/* Screen reader summary */}
      <div className="sr-only" role="region" aria-label="Chart summary">
        Final portfolio value of {formatCurrency(result.finalPortfolioValue)} after{' '}
        {points.length} years. Total invested:{' '}
        {formatCurrency(result.totalPrincipalInvested)}. Growth earned:{' '}
        {formatCurrency(result.totalGrowthEarned)} ({formatPercent(result.roiPercent)} ROI).
      </div>
    </div>
  );
}

function LegendItem({ opacity, label }: { opacity: number; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="inline-block w-4 h-3 rounded-sm border border-gray-400"
        style={{ background: `rgba(17,24,39,${opacity})` }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

function MilestoneBadge({ label, year }: { label: string; year: number }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs border border-gray-300 rounded text-gray-600">
      <span className="font-medium">{label}</span>
      <span className="text-gray-400">Yr {year}</span>
    </span>
  );
}
