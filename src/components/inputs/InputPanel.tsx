'use client';

import { useState } from 'react';
import { useSimulatorStore } from '@/features/simulator/store';
import { InputField } from './InputField';
import { SelectField } from './SelectField';
import type { Frequency, RateMode, VariableScenarioPreset } from '@/domain/simulation/types';
import { PRESET_SCENARIO_LABELS } from '@/domain/simulation/scenarios';

const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annually', label: 'Annually' },
];

const PRESET_OPTIONS = (
  Object.entries(PRESET_SCENARIO_LABELS) as [
    Exclude<VariableScenarioPreset, 'custom'>,
    string,
  ][]
).map(([value, label]) => ({ value, label }));

export function InputPanel() {
  const { inputs, validationErrors, setInput, resetToDefaults } = useSimulatorStore();
  const [advancedOpen, setAdvancedOpen] = useState(false);

  function handleNumber(
    key: keyof typeof inputs,
    raw: string,
    isFloat = true
  ) {
    const parsed = isFloat ? parseFloat(raw) : parseInt(raw, 10);
    if (raw === '' || raw === '-') {
      // Allow partial editing — don't update store with NaN
      return;
    }
    if (!isNaN(parsed)) {
      setInput(key as Parameters<typeof setInput>[0], parsed as never);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Core inputs */}
      <InputField
        label="Initial Investment"
        id="initialInvestment"
        type="number"
        min={0}
        step={100}
        prefix="$"
        defaultValue={inputs.initialInvestment}
        key={`init-${inputs.initialInvestment}`}
        onBlur={(e) => handleNumber('initialInvestment', e.target.value)}
        error={validationErrors.initialInvestment}
      />

      <InputField
        label="Recurring Contribution"
        id="recurringContribution"
        type="number"
        min={0}
        step={100}
        prefix="$"
        defaultValue={inputs.recurringContribution}
        key={`contrib-${inputs.recurringContribution}`}
        onBlur={(e) => handleNumber('recurringContribution', e.target.value)}
        error={validationErrors.recurringContribution}
      />

      <SelectField
        label="Contribution Frequency"
        id="contributionFrequency"
        options={FREQUENCY_OPTIONS}
        value={inputs.contributionFrequency}
        onChange={(e) => setInput('contributionFrequency', e.target.value as Frequency)}
      />

      {/* Rate Mode Toggle */}
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-900">Return Mode</span>
        <div className="flex border border-gray-300 rounded overflow-hidden" role="group" aria-label="Return mode">
          {(['fixed', 'variable'] as RateMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setInput('rateMode', mode)}
              aria-pressed={inputs.rateMode === mode}
              className={[
                'flex-1 py-2 text-sm font-medium capitalize transition-colors',
                inputs.rateMode === mode
                  ? 'bg-black text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50',
              ].join(' ')}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {inputs.rateMode === 'fixed' ? (
        <InputField
          label="Annual Return Rate"
          id="annualReturnRate"
          type="number"
          step={0.1}
          suffix="%"
          defaultValue={inputs.annualReturnRate}
          key={`rate-${inputs.annualReturnRate}`}
          onBlur={(e) => handleNumber('annualReturnRate', e.target.value)}
          error={validationErrors.annualReturnRate}
        />
      ) : (
        <SelectField
          label="Return Scenario"
          id="variableScenarioPreset"
          options={PRESET_OPTIONS}
          value={inputs.variableScenarioPreset ?? 'average'}
          onChange={(e) =>
            setInput('variableScenarioPreset', e.target.value as VariableScenarioPreset)
          }
        />
      )}

      <SelectField
        label="Compounding Frequency"
        id="compoundingFrequency"
        options={FREQUENCY_OPTIONS}
        value={inputs.compoundingFrequency}
        onChange={(e) => setInput('compoundingFrequency', e.target.value as Frequency)}
      />

      <InputField
        label="Time Horizon"
        id="timeHorizonYears"
        type="number"
        min={1}
        max={100}
        step={1}
        suffix="yrs"
        defaultValue={inputs.timeHorizonYears}
        key={`horizon-${inputs.timeHorizonYears}`}
        onBlur={(e) => handleNumber('timeHorizonYears', e.target.value, false)}
        error={validationErrors.timeHorizonYears}
      />

      {/* Advanced section */}
      <div className="border-t border-gray-200 pt-3">
        <button
          type="button"
          onClick={() => setAdvancedOpen(!advancedOpen)}
          aria-expanded={advancedOpen}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          <span>Advanced Settings</span>
          <span className="text-gray-400 text-xs">{advancedOpen ? '▲' : '▼'}</span>
        </button>

        {advancedOpen && (
          <div className="flex flex-col gap-4 mt-4">
            {/* Contribution Step-Up */}
            <div className="flex items-center justify-between">
              <label htmlFor="stepUpToggle" className="text-sm text-gray-700">
                Annual Contribution Step-Up
              </label>
              <button
                id="stepUpToggle"
                role="switch"
                aria-checked={inputs.contributionStepUpEnabled ?? false}
                onClick={() =>
                  setInput('contributionStepUpEnabled', !(inputs.contributionStepUpEnabled ?? false))
                }
                className={[
                  'relative inline-flex h-5 w-9 rounded-full transition-colors',
                  inputs.contributionStepUpEnabled ? 'bg-black' : 'bg-gray-300',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 mt-0.5 rounded-full bg-white shadow transition-transform',
                    inputs.contributionStepUpEnabled ? 'translate-x-4' : 'translate-x-0.5',
                  ].join(' ')}
                />
              </button>
            </div>

            {inputs.contributionStepUpEnabled && (
              <InputField
                label="Step-Up Rate"
                id="annualContributionStepUpRate"
                type="number"
                min={0}
                max={100}
                step={0.5}
                suffix="%"
                defaultValue={inputs.annualContributionStepUpRate ?? 3}
                key={`stepup-${inputs.annualContributionStepUpRate}`}
                onBlur={(e) =>
                  handleNumber('annualContributionStepUpRate', e.target.value)
                }
              />
            )}

            {/* Starting Delay */}
            <InputField
              label="Starting Delay"
              id="startingDelayMonths"
              type="number"
              min={0}
              max={600}
              step={1}
              suffix="mo"
              hint="Delay before contributions begin"
              defaultValue={inputs.startingDelayMonths ?? 0}
              key={`delay-${inputs.startingDelayMonths}`}
              onBlur={(e) =>
                handleNumber('startingDelayMonths', e.target.value, false)
              }
            />
          </div>
        )}
      </div>

      {/* Reset */}
      <button
        type="button"
        onClick={resetToDefaults}
        className="mt-1 text-sm text-gray-500 underline underline-offset-2 hover:text-gray-900 text-left"
      >
        Reset to defaults
      </button>
    </div>
  );
}
