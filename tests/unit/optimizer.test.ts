import { describe, it, expect } from "vitest";

import { optimizeWorkload } from "@/lib/engine/optimizer";
import type { TrafficAllocation } from "@/lib/types/optimization";
import { baselineWorkload  } from "../fixtures/workloads";

import {
  testModels,
  frontierModel,
  standardModel,
} from "../fixtures/pricing";

const catalog = {
  version: "test-v1",
  updatedAt: "2026-12-16",
  models: testModels,
};

describe("Workload optimizer", () => {
  it("calculates correct baseline cost", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.totalCurrentMonthlyCost
    ).toBeCloseTo(1750);
  });

  it("selects an eligible lower-cost model", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.lines[0].optimizedPlan.allocations
        .some(
          (allocation: TrafficAllocation)  =>
            allocation.model.modelId ===
            standardModel.modelId
        )
    ).toBe(true);
  });

  it("does not violate frontier quality requirements", () => {
    const result = optimizeWorkload(
      {
        lines: [{
          ...baselineWorkload,
          qualityRequirement: "frontier",
        }],
      },
      catalog
    );

    const allocations =
      result.lines[0].optimizedPlan.allocations;

    expect(
      allocations.every(
                  

        (allocation: TrafficAllocation)  =>
          allocation.model.modelId ===
          frontierModel.modelId
      )
    ).toBe(true);
  });

  it("does not double-count caching after model replacement", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.totalOptimizedMonthlyCost
    ).toBeCloseTo(350);
  });

  it("never recommends a more expensive plan", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.totalOptimizedMonthlyCost
    ).toBeLessThanOrEqual(
      result.totalCurrentMonthlyCost
    );
  });

  it("applies commitment after optimization", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.totalMonthlyCostWithCommitment
    ).toBeCloseTo(
      result.totalOptimizedMonthlyCost * 0.8
    );
  });

  it("aggregates multiple workload lines", () => {
    const result = optimizeWorkload(
      {
        lines: [
          baselineWorkload,
          {
            ...baselineWorkload,
            id: "baseline-2",
          },
        ],
      },
      catalog
    );

    expect(
      result.totalCurrentMonthlyCost
    ).toBeCloseTo(3500);

    expect(
      result.totalOptimizedMonthlyCost
    ).toBeCloseTo(700);
  });

  it("preserves the pricing catalog version", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(result.pricingVersion).toBe("test-v1");
  });

  it("ensures traffic allocations sum to one", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    const totalShare =
      result.lines[0].optimizedPlan.allocations.reduce(
                  

        (sum:number, allocation: TrafficAllocation ) =>
          sum + allocation.requestShare,
        0
      );

    expect(totalShare).toBeCloseTo(1);
  });

  it("reconciles savings with actual cost reduction", () => {
    const result = optimizeWorkload(
      { lines: [baselineWorkload] },
      catalog
    );

    expect(
      result.totalSavings.monthlyUsd
    ).toBeCloseTo(
      result.totalCurrentMonthlyCost -
      result.totalOptimizedMonthlyCost
    );
  });
});