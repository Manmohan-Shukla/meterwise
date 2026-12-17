import { describe, it, expect } from "vitest";

import {
  calculateAllocationCost,
  calculatePlanCost,
} from "@/lib/engine/allocation";

import { frontierModel }
  from "../fixtures/pricing";

import { baselineWorkload }
  from "../fixtures/workloads";

import type { TrafficAllocation }
  from "@/lib/types";

const allocation: TrafficAllocation = {
  model: {
    provider: frontierModel.provider,
    modelId: frontierModel.modelId,
  },

  requestShare: 1,
  batchShare: 0.4,
  cacheHitShare: 1,
};

describe("Traffic allocation", () => {
  it("does not stack unsupported batch and cache discounts", () => {
    const result = calculateAllocationCost(
      baselineWorkload,
      allocation,
      frontierModel
    );

    // Real-time: 60% of $1,300 = $780
    // Batch: 40% of $875 = $350

    expect(result.totalCost)
      .toBeCloseTo(1130);
  });

  it("supports explicitly compatible batch caching", () => {
    const model = {
      ...frontierModel,

      batch: {
        rates: {
          input: 2.5,
          output: 7.5,
        },

        cachePricing: {
          read: 0.25,
          write: null,
          minimumPrefixTokens: 100,
        },
      },
    };

    const result = calculateAllocationCost(
      baselineWorkload,
      allocation,
      model
    );

    expect(result.totalCost)
      .toBeCloseTo(1040);
  });

  it("rejects incomplete traffic allocations", () => {
    expect(() =>
      calculatePlanCost(
        baselineWorkload,
        [
          {
            ...allocation,
            requestShare: 0.5,
          },
        ],
        [frontierModel]
      )
    ).toThrow();
  });

  it("rejects overlapping traffic allocations", () => {
    expect(() =>
      calculatePlanCost(
        baselineWorkload,
        [allocation, allocation],
        [frontierModel]
      )
    ).toThrow();
  });

  it("reconciles all billing components", () => {
    const result = calculateAllocationCost(
      baselineWorkload,
      allocation,
      frontierModel
    );

    expect(result.totalCost).toBeCloseTo(
      result.inputCost +
      result.outputCost +
      result.cacheReadCost +
      result.cacheWriteCost
    );
  });
});