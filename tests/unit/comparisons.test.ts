
import { describe, it, expect } from "vitest";

import {
  getTopModelComparisons,
} from "@/lib/engine/comparisons";

import {
  baselineWorkload,
} from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
  smallModel,
  testModels,
} from "../fixtures/pricing";

describe("Top model comparisons", () => {
  it("returns eligible models only", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    expect(results).toHaveLength(2);
  });

  it("sorts by optimized monthly cost", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    expect(
      results[0].model.modelId
    ).toBe(standardModel.modelId);

    expect(
      results[0].optimizedMonthlyCost
    ).toBeCloseTo(350);

    expect(
      results[1].optimizedMonthlyCost
    ).toBeCloseTo(1184);
  });

  it("returns a maximum of three models", () => {
    const additionalModels = [
      {
        ...standardModel,
        modelId: "standard-alternative-1",
      },
      {
        ...standardModel,
        modelId: "standard-alternative-2",
      },
      {
        ...standardModel,
        modelId: "standard-alternative-3",
      },
    ];

    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      [...testModels, ...additionalModels]
    );

    expect(results).toHaveLength(3);
  });

  it("marks the selected recommendation", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    expect(
      results[0].isRecommended
    ).toBe(true);

    expect(
      results.filter(
        (model) => model.isRecommended
      )
    ).toHaveLength(1);
  });

  it("identifies the current model", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    const current = results.find(
      (model) => model.isCurrentModel
    );

    expect(
      current?.model.modelId
    ).toBe(frontierModel.modelId);
  });

  it("calculates monthly and annual savings", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    expect(
      results[0].savings.monthlyUsd
    ).toBeCloseTo(1400);

    expect(
      results[0].savings.annualUsd
    ).toBeCloseTo(16800);

    expect(
      results[0].savings.percentage
    ).toBeCloseTo(80);
  });

  it("distinguishes list and optimized prices", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    const frontier = results.find(
      (model) => model.isCurrentModel
    );

    expect(
      frontier?.listMonthlyCost
    ).toBeCloseTo(1750);

    expect(
      frontier?.optimizedMonthlyCost
    ).toBeCloseTo(1184);
  });

  it("excludes models below the required quality", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    expect(
      results.some(
        (model) =>
          model.model.modelId === smallModel.modelId
      )
    ).toBe(false);
  });

  it("respects frontier-only requirements", () => {
    const results = getTopModelComparisons(
      {
        ...baselineWorkload,
        qualityRequirement: "frontier",
      },
      frontierModel,
      frontierModel,
      testModels
    );

    expect(results).toHaveLength(1);

    expect(
      results[0].qualityTier
    ).toBe("frontier");
  });

  it("excludes insufficient context windows", () => {
    const restrictedModel = {
      ...standardModel,
      contextWindow: 100,
    };

    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      frontierModel,
      [frontierModel, restrictedModel]
    );

    expect(results).toHaveLength(1);
  });

  it("returns an empty array without eligible models", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      frontierModel,
      [smallModel]
    );

    expect(results).toEqual([]);
  });

  it("includes tradeoffs and evidence sources", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    for (const model of results) {
      expect(model.tradeoff).toBeTruthy();

      expect(
        model.qualitySourceUrl
      ).toMatch(/^https:\/\//);
    }
  });

  it("removes duplicate model identifiers", () => {
    const results = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      [
        ...testModels,
        standardModel,
        frontierModel,
      ]
    );

    expect(results).toHaveLength(2);
  });

  it("produces deterministic ordering", () => {
    const first = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      testModels
    );

    const second = getTopModelComparisons(
      baselineWorkload,
      frontierModel,
      standardModel,
      [...testModels].reverse()
    );

    expect(first).toEqual(second);
  });
});
