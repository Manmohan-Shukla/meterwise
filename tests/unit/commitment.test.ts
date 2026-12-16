import { describe, it, expect } from "vitest";

import { applyCommitmentDiscount } from "@/lib/engine/commitment";

describe("Committed capacity", () => {
  it("applies the default 20 percent discount", () => {
    expect(
      applyCommitmentDiscount(1000)
    ).toBeCloseTo(800);
  });

  it("applies discount to optimized cost", () => {
    expect(
      applyCommitmentDiscount(350)
    ).toBeCloseTo(280);
  });

  it("handles zero cost", () => {
    expect(
      applyCommitmentDiscount(0)
    ).toBe(0);
  });

  it("rejects negative costs", () => {
    expect(() =>
      applyCommitmentDiscount(-100)
    ).toThrow();
  });
});