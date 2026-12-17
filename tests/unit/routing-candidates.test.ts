import { describe, it, expect } from "vitest";

import { evaluateRoutingCandidate } from "@/lib/engine/candidates";

import { baselineWorkload } from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
  smallModel,
  testModels,
} from "../fixtures/pricing";

describe("Routing candidates", () => {
  it("evaluates a conditional mixed-model routing plan", () => {
    const result = evaluateRoutingCandidate(
      baselineWorkload,
      standardModel,
      testModels
    );

    expect(result).not.toBeNull();

    expect(result?.monthlyCost)
      .toBeCloseTo(266);
  });

  it("preserves frontier quality requirements", () => {
    const result = evaluateRoutingCandidate(
      {
        ...baselineWorkload,
        qualityRequirement: "frontier",
      },
      frontierModel,
      testModels
    );

    expect(result).toBeNull();
  });

  it("ensures traffic shares sum to one", () => {
    const result = evaluateRoutingCandidate(
      baselineWorkload,
      standardModel,
      testModels
    );

    expect(result).not.toBeNull();

    const totalShare =
      result!.allocations.reduce(
        (sum, allocation) =>
          sum + allocation.requestShare,
        0
      );

    expect(totalShare).toBeCloseTo(1);
  });

  it("routes simpler traffic to a basic model", () => {
    const result = evaluateRoutingCandidate(
      baselineWorkload,
      standardModel,
      testModels
    );

    expect(
      result?.allocations.some(
        (allocation) =>
          allocation.model.modelId ===
          smallModel.modelId
      )
    ).toBe(true);
  });

  it("returns null when no cheaper routing target exists", () => {
    const result = evaluateRoutingCandidate(
      baselineWorkload,
      standardModel,
      [frontierModel, standardModel]
    );

    expect(result).toBeNull();
  });

  it("rejects routing targets without task-specific evidence", () => {
    const unknownModel = {
      ...smallModel,
      qualityByTask: {},
    };

    const result = evaluateRoutingCandidate(
      baselineWorkload,
      standardModel,
      [standardModel, unknownModel]
    );

    expect(result).toBeNull();
  });
});