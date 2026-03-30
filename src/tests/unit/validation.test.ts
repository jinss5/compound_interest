import { describe, it, expect } from 'vitest';
import { validateInputs, normalizeInputs } from '@/domain/simulation/validation';
import { DEFAULT_INPUTS } from '@/features/simulator/constants/defaults';

describe('validateInputs', () => {
  it('accepts valid default inputs', () => {
    const { valid } = validateInputs(DEFAULT_INPUTS);
    expect(valid).toBe(true);
  });

  it('rejects negative initial investment', () => {
    const { valid, errors } = validateInputs({
      ...DEFAULT_INPUTS,
      initialInvestment: -100,
    });
    expect(valid).toBe(false);
    expect(errors.initialInvestment).toBeDefined();
  });

  it('rejects time horizon below 1', () => {
    const { valid, errors } = validateInputs({
      ...DEFAULT_INPUTS,
      timeHorizonYears: 0,
    });
    expect(valid).toBe(false);
    expect(errors.timeHorizonYears).toBeDefined();
  });

  it('rejects annual return > 100', () => {
    const { valid, errors } = validateInputs({
      ...DEFAULT_INPUTS,
      annualReturnRate: 101,
    });
    expect(valid).toBe(false);
    expect(errors.annualReturnRate).toBeDefined();
  });

  it('accepts negative annual return within range', () => {
    const { valid } = validateInputs({
      ...DEFAULT_INPUTS,
      annualReturnRate: -50,
    });
    expect(valid).toBe(true);
  });
});

describe('normalizeInputs', () => {
  it('clamps negative initialInvestment to 0', () => {
    const result = normalizeInputs({ ...DEFAULT_INPUTS, initialInvestment: -500 });
    expect(result.initialInvestment).toBe(0);
  });

  it('rounds non-integer time horizon', () => {
    const result = normalizeInputs({ ...DEFAULT_INPUTS, timeHorizonYears: 10.7 });
    expect(result.timeHorizonYears).toBe(11);
  });
});
