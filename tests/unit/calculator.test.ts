import { describe, it, expect } from "vitest";

import { calculateMonthlyCost } from "@/lib/engine/calculator";

import { validWorkloadLine  } from "../fixtures/workloads";
import { frontierModel } from "../fixtures/pricing";

describe("Monthly cost calculator", () => {
  it("calculates monthly input token cost", () => {
    const result = calculateMonthlyCost(
      validWorkloadLine ,
      frontierModel
    );

    expect(result.inputCost).toBeCloseTo(1000);
  });

  it("calculates monthly output token cost", () => {
    const result = calculateMonthlyCost(
      validWorkloadLine ,
      frontierModel
    );

    expect(result.outputCost).toBeCloseTo(750);
  });

  it("calculates total monthly cost", () => {
    const result = calculateMonthlyCost(
      validWorkloadLine,
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("returns zero cost for zero requests", () => {
    const result = calculateMonthlyCost(
      {
        ...validWorkloadLine,
        requestsPerMonth: 0,
      },
      frontierModel
    );

    expect(result.totalCost).toBe(0);
  });

  it("handles zero input tokens", () => {
    const result = calculateMonthlyCost(
      {
        ...validWorkloadLine,
        avgInputTokens: 0,
      },
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(750);
  });

  it("handles zero output tokens", () => {
    const result = calculateMonthlyCost(
      {
        ...validWorkloadLine,
        avgOutputTokens: 0,
      },
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(1000);
  });

  it("rejects negative request volumes", () => {
    expect(() =>
      calculateMonthlyCost(
        {
          ...validWorkloadLine,
          requestsPerMonth: -100,
        },
        frontierModel
      )
    ).toThrow();
  });

  it("rejects negative pricing", () => {
    expect(() =>
      calculateMonthlyCost(
        validWorkloadLine,
        {
          ...frontierModel,
          rates: {
            input: -5,
            output: 15,
          },
        }
      )
    ).toThrow();
  });

  it("handles large workloads", () => {
    const result = calculateMonthlyCost(
      {
        ...validWorkloadLine,
        requestsPerMonth: 1_000_000_000,
      },
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(17_500_000);
  });

  it("does not include caching in baseline cost", () => {
    const result = calculateMonthlyCost(
      validWorkloadLine,
      frontierModel
    );

    expect(result.cacheReadCost).toBe(0);
    expect(result.cacheWriteCost).toBe(0);
  });
});