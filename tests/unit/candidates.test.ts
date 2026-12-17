import { describe, it, expect } from "vitest";

import {
  evaluateBestAllocation,
  selectBestCandidate,
} from "@/lib/engine/candidates";

import {
  frontierModel,
  standardModel,
  smallModel,
} from "../fixtures/pricing";

import { baselineWorkload }
  from "../fixtures/workloads";

describe("Candidate optimization", () => {
  it("evaluates caching and batch combinations", () => {
    const result = evaluateBestAllocation(
      baselineWorkload,
      frontierModel
    );

    expect(result.monthlyCost)
      .toBeCloseTo(1184);
  });

  it("does not enable unsupported discounts", () => {
    const result = evaluateBestAllocation(
      baselineWorkload,
      standardModel
    );

    expect(result.allocation.cacheHitShare)
      .toBe(0);

    expect(result.allocation.batchShare)
      .toBe(0);

    expect(result.monthlyCost)
      .toBeCloseTo(350);
  });

  it("selects the cheapest eligible model", () => {
    const result = selectBestCandidate(
      baselineWorkload,
      frontierModel,
      [
        frontierModel,
        standardModel,
        smallModel,
      ]
    );

    expect(result.model.modelId)
      .toBe(standardModel.modelId);
  });

  it("compares final costs instead of baseline prices", () => {
    const alternative = {
      ...standardModel,

      rates: {
        input: 4,
        output: 12,
      },
    };

    const result = selectBestCandidate(
      baselineWorkload,
      frontierModel,
      [frontierModel, alternative]
    );

    // Alternative baseline: $1,400
    // Frontier optimized: $1,184

    expect(result.model.modelId)
      .toBe(frontierModel.modelId);

    expect(result.monthlyCost)
      .toBeCloseTo(1184);
  });

  it("preserves frontier quality requirements", () => {
    const result = selectBestCandidate(
      {
        ...baselineWorkload,
        qualityRequirement: "frontier",
      },
      frontierModel,
      [
        frontierModel,
        standardModel,
        smallModel,
      ]
    );

    expect(result.model.modelId)
      .toBe(frontierModel.modelId);
  });

  it("retains the current model when no alternative qualifies", () => {
    const result = selectBestCandidate(
      baselineWorkload,
      frontierModel,
      [smallModel]
    );

    expect(result.model.modelId)
      .toBe(frontierModel.modelId);
  });

  it("does not recommend expensive cache writes", () => {
    const model = {
      ...frontierModel,

      batch: null,

      cache: {
        read: 0.5,
        write: 100,
        minimumPrefixTokens: 100,
      },
    };

    const result = evaluateBestAllocation(
      baselineWorkload,
      model
    );

    expect(result.allocation.cacheHitShare)
      .toBe(0);

    expect(result.monthlyCost)
      .toBeCloseTo(1750);
  });

  it("does not exceed the batch eligible share", () => {
    const result = evaluateBestAllocation(
      baselineWorkload,
      frontierModel
    );

    expect(result.allocation.batchShare)
      .toBeLessThanOrEqual(
        baselineWorkload.batchEligibleShare
      );
  });
});