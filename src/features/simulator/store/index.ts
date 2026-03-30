'use client';

import { create } from 'zustand';
import type { SimulatorInputs } from '@/domain/simulation/types';
import type { SimulationResult } from '@/domain/simulation/types';
import { runSimulation } from '@/domain/simulation/engine';
import { validateInputs } from '@/domain/simulation/validation';
import { DEFAULT_INPUTS } from '../constants/defaults';

interface SimulatorStore {
  inputs: SimulatorInputs;
  result: SimulationResult | null;
  validationErrors: Partial<Record<keyof SimulatorInputs, string>>;
  setInput: <K extends keyof SimulatorInputs>(key: K, value: SimulatorInputs[K]) => void;
  recompute: () => void;
  resetToDefaults: () => void;
}

function computeResult(inputs: SimulatorInputs): SimulationResult | null {
  const { valid } = validateInputs(inputs);
  if (!valid) return null;
  try {
    return runSimulation(inputs);
  } catch {
    return null;
  }
}

export const useSimulatorStore = create<SimulatorStore>((set, get) => ({
  inputs: DEFAULT_INPUTS,
  result: computeResult(DEFAULT_INPUTS),
  validationErrors: {},

  setInput: (key, value) => {
    const nextInputs = { ...get().inputs, [key]: value };
    const { errors } = validateInputs(nextInputs);
    const { valid } = validateInputs(nextInputs);
    set({
      inputs: nextInputs,
      validationErrors: errors,
      result: valid ? computeResult(nextInputs) : get().result,
    });
  },

  recompute: () => {
    const { inputs } = get();
    const { valid, errors } = validateInputs(inputs);
    set({
      validationErrors: errors,
      result: valid ? computeResult(inputs) : null,
    });
  },

  resetToDefaults: () => {
    set({
      inputs: DEFAULT_INPUTS,
      result: computeResult(DEFAULT_INPUTS),
      validationErrors: {},
    });
  },
}));
