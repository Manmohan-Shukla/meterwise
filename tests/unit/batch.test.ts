import { describe, it, expect } from "vitest";

import { calculateBatchCost } from "@/lib/engine/batch";

import { validWorkloadLine } from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
} from "../fixtures/pricing";

describe("Batch processing", () => {
  it("calculates mixed standard and batch cost", () => {
    const result = calculateBatchCost(
      validWorkloadLine,
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(1400);
  });

  it("returns baseline when no traffic is batch eligible", () => {
    const result = calculateBatchCost(
      {
        ...validWorkloadLine,
        batchEligibleShare: 0,
      },
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("applies batch rates to fully eligible traffic", () => {
    const result = calculateBatchCost(
      {
        ...validWorkloadLine,
        batchEligibleShare: 1,
      },
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(875);
  });

  it("returns baseline for unsupported batch pricing", () => {
    const result = calculateBatchCost(
      validWorkloadLine,
      standardModel
    );

    expect(result.totalCost).toBeCloseTo(350);
  });

  it("rejects invalid batch shares", () => {
    expect(() =>
      calculateBatchCost(
        {
          ...validWorkloadLine,
          batchEligibleShare: 1.5,
        },
        frontierModel
      )
    ).toThrow();
  });
});