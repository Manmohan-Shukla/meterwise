
import { describe, it, expect } from "vitest";

import {
  evaluateOriginalModelRouting,
} from "@/lib/engine/candidates";

import {
  baselineWorkload,
} from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
  smallModel,
  testModels,
} from "../fixtures/pricing";

describe("Original-model routing", () => {
  it("retains the original model for 70% of traffic", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    expect(result).not.toBeNull();

    expect(
      result?.allocations[0].model.modelId
    ).toBe(frontierModel.modelId);

    expect(
      result?.allocations[0].requestShare
    ).toBeCloseTo(0.7);
  });

  it("routes 30% of traffic to a small model", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    expect(
      result?.allocations[1].model.modelId
    ).toBe(smallModel.modelId);

    expect(
      result?.allocations[1].requestShare
    ).toBeCloseTo(0.3);
  });

  it("calculates isolated routing cost correctly", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    expect(
      result?.monthlyCost
    ).toBeCloseTo(1246);
  });

  it("preserves total traffic allocation", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    const totalShare = result?.allocations.reduce(
      (sum, allocation) =>
        sum + allocation.requestShare,
      0
    );

    expect(totalShare).toBeCloseTo(1);
  });

  it("rejects routing for frontier-only workloads", () => {
    const result = evaluateOriginalModelRouting(
      {
        ...baselineWorkload,
        qualityRequirement: "frontier",
      },
      frontierModel,
      testModels
    );

    expect(result).toBeNull();
  });

  it("does not route to mid-tier models", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      [frontierModel, standardModel]
    );

    expect(result).toBeNull();
  });

  it("rejects models without task evidence", () => {
    const unknownModel = {
      ...smallModel,
      qualityByTask: {},
    };

    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      [frontierModel, unknownModel]
    );

    expect(result).toBeNull();
  });

  it("requires workload-specific validation", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    expect(
      result?.requiresValidation
    ).toBe(true);
  });

  it("does not recommend routing when costs increase", () => {
    const expensiveSmallModel = {
      ...smallModel,
      rates: {
        input: 100,
        output: 100,
      },
    };

    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      [frontierModel, expensiveSmallModel]
    );

    expect(result).toBeNull();
  });

  it("excludes caching and batch discounts", () => {
    const result = evaluateOriginalModelRouting(
      baselineWorkload,
      frontierModel,
      testModels
    );

    for (const allocation of result!.allocations) {
      expect(allocation.cacheHitShare).toBe(0);
      expect(allocation.batchShare).toBe(0);
    }
  });
});
