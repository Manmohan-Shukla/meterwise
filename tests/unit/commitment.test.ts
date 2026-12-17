import { describe, it, expect } from "vitest";

import {
  applyCommitmentDiscount,
  calculateCommitmentCost,
} from "@/lib/engine/commitment";

describe("Committed capacity pricing", () => {
  it("applies a flat 20% discount", () => {
    expect(
      applyCommitmentDiscount(1000)
    ).toBeCloseTo(800);
  });

  it("handles zero expenditure", () => {
    expect(
      applyCommitmentDiscount(0)
    ).toBe(0);
  });

  it("rejects negative expenditure", () => {
    expect(() =>
      applyCommitmentDiscount(-100)
    ).toThrow();
  });

  it("rejects non-finite expenditure", () => {
    expect(() =>
      applyCommitmentDiscount(Infinity)
    ).toThrow();

    expect(() =>
      applyCommitmentDiscount(NaN)
    ).toThrow();
  });

  it("selects commitment when it is cheaper", () => {
    expect(
      calculateCommitmentCost(1000, 900)
    ).toBeCloseTo(800);
  });

  it("preserves an already cheaper optimized plan", () => {
    expect(
      calculateCommitmentCost(1750, 1184)
    ).toBeCloseTo(1184);
  });

  it("does not double-count existing discounts", () => {
    expect(
      calculateCommitmentCost(1000, 500)
    ).toBeCloseTo(500);
  });

  it("handles equal commitment and optimized costs", () => {
    expect(
      calculateCommitmentCost(1000, 800)
    ).toBeCloseTo(800);
  });

  it("rejects invalid optimized expenditure", () => {
    expect(() =>
      calculateCommitmentCost(1000, -100)
    ).toThrow();
  });
});