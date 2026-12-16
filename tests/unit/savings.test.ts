import { describe, it, expect } from "vitest";

import { calculateSavings } from "@/lib/engine/savings";

describe("Savings calculation", () => {
  it("calculates monthly savings", () => {
    const result = calculateSavings(1750, 350);

    expect(result.monthlyUsd).toBeCloseTo(1400);
  });

  it("calculates annual savings", () => {
    const result = calculateSavings(1750, 350);

    expect(result.annualUsd).toBeCloseTo(16800);
  });

  it("calculates savings percentage", () => {
    const result = calculateSavings(1750, 350);

    expect(result.percentage).toBeCloseTo(80);
  });

  it("returns zero savings for unchanged cost", () => {
    const result = calculateSavings(100, 100);

    expect(result.monthlyUsd).toBe(0);
    expect(result.percentage).toBe(0);
  });

  it("handles zero baseline without division by zero", () => {
    const result = calculateSavings(0, 0);

    expect(result.percentage).toBe(0);
    expect(Number.isFinite(result.percentage)).toBe(true);
  });

  it("represents cost increases as negative savings", () => {
    const result = calculateSavings(100, 120);

    expect(result.monthlyUsd).toBe(-20);
    expect(result.percentage).toBeCloseTo(-20);
  });

  it("rejects negative costs", () => {
    expect(() => calculateSavings(-100, 50)).toThrow();
  });
});