'use client';

import { useSimulatorStore } from '@/features/simulator/store';
import { InputPanel } from '@/components/inputs/InputPanel';
import { PortfolioGrowthChart } from '@/components/charts/PortfolioGrowthChart';
import { SummaryMetricsGrid } from '@/components/metrics/SummaryMetricsGrid';
import { EducationalExplanation } from '@/components/educational/EducationalExplanation';
import { ReferenceContextNote } from '@/components/educational/ReferenceContextNote';

export function SimulatorLayout() {
  const result = useSimulatorStore((s) => s.result);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Compound Interest Simulator</h1>
        <p className="text-sm text-gray-500 mt-1">
          Model long-term portfolio growth through compound returns and recurring contributions.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Input Panel */}
        <aside className="w-full lg:w-72 xl:w-80 shrink-0">
          <div className="border border-gray-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
              Inputs
            </h2>
            <InputPanel />
          </div>
        </aside>

        {/* Right: Chart + Metrics */}
        <main className="flex-1 min-w-0 flex flex-col gap-5">
          {result ? (
            <>
              {/* Chart */}
              <div className="border border-gray-200 rounded-lg p-5">
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
                  Portfolio Growth
                </h2>
                <PortfolioGrowthChart result={result} />
              </div>

              {/* Metrics */}
              <SummaryMetricsGrid result={result} />

              {/* Educational note */}
              <EducationalExplanation result={result} />

              {/* Reference context */}
              <ReferenceContextNote />
            </>
          ) : (
            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-400 text-sm">
              Adjust your inputs to see the simulation results.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
