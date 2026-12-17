import { describe, it, expect } from "vitest";

import { optimizeWorkload } from "@/lib/engine/optimizer";
import type { TrafficAllocation } from "@/lib/types/optimization";
import { baselineWorkload  } from "../fixtures/workloads";
import type { PricingCatalog } from "@/lib/types";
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
it("exposes original-model routing separately", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.lines[0].originalModelRoutingScenario
  ).not.toBeNull();

  expect(
    result.totalMonthlyCostWithOriginalModelRouting
  ).toBeCloseTo(1246);

  expect(
    result.totalSavingsWithOriginalModelRouting.monthlyUsd
  ).toBeCloseTo(504);
});

it("does not modify primary optimized savings", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.totalOptimizedMonthlyCost
  ).toBeCloseTo(350);

  expect(
    result.totalMonthlyCostWithRouting
  ).toBeCloseTo(266);

  expect(
    result.totalMonthlyCostWithOriginalModelRouting
  ).toBeCloseTo(1246);
});

it("falls back to original cost when routing is unavailable", () => {
  const result = optimizeWorkload(
    {
      lines: [
        {
          ...baselineWorkload,
          qualityRequirement: "frontier",
        },
      ],
    },
    catalog
  );

  expect(
    result.lines[0].originalModelRoutingScenario
  ).toBeNull();

  expect(
    result.totalMonthlyCostWithOriginalModelRouting
  ).toBeCloseTo(1750);

  expect(
    result.totalSavingsWithOriginalModelRouting.monthlyUsd
  ).toBe(0);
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

  it("applies commitment to undiscounted model pricing", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.totalMonthlyCostWithCommitment
  ).toBeCloseTo(280);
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
  it("selects models based on final optimized cost rather than baseline pricing", () => {
  const alternative = {
    ...standardModel,
    rates: {
      input: 4,
      output: 12,
    },
  };

  const customCatalog: PricingCatalog = {
    ...catalog,
    models: [
      frontierModel,
      alternative,
    ],
  };

  const result = optimizeWorkload(
    {
      lines: [baselineWorkload],
    },
    customCatalog
  );

  expect(
    result.lines[0].optimizedPlan.allocations[0]
      .model.modelId
  ).toBe(frontierModel.modelId);

  expect(
    result.totalOptimizedMonthlyCost
  ).toBeCloseTo(1184);
});
it("reconciles incremental optimization savings", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  const line = result.lines[0];

  const standardSavings =
    line.optimizedPlan.steps
      .filter(
        (step) =>
          step.lever !== "committed-capacity"
      )
      .reduce(
        (sum, step) => sum + step.savingsUsd,
        0
      );

  expect(standardSavings).toBeCloseTo(
    line.savings.monthlyUsd
  );
});

it("maintains a continuous optimization cost ledger", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  const steps =
    result.lines[0].optimizedPlan.steps;

  for (let i = 1; i < steps.length; i++) {
    expect(
      steps[i].costBefore
    ).toBeCloseTo(
      steps[i - 1].costAfter
    );
  }
});

it("handles workloads with zero requests", () => {
  const result = optimizeWorkload(
    {
      lines: [
        {
          ...baselineWorkload,
          requestsPerMonth: 0,
        },
      ],
    },
    catalog
  );

  expect(result.totalCurrentMonthlyCost)
    .toBe(0);

  expect(result.totalOptimizedMonthlyCost)
    .toBe(0);

  expect(result.totalSavings.percentage)
    .toBe(0);
});

    it("exposes conditional intelligent routing savings", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  const scenario = result.lines[0].routingScenario;

  expect(scenario).not.toBeNull();

  expect(scenario?.monthlyCost).toBeCloseTo(266);

  expect(scenario?.requiresValidation).toBe(true);
});

it("keeps conditional routing separate from primary savings", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.totalOptimizedMonthlyCost
  ).toBeCloseTo(350);

  expect(
    result.totalMonthlyCostWithRouting
  ).toBeCloseTo(266);
});

it("calculates additional routing savings correctly", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.lines[0].routingScenario
      ?.additionalMonthlySavings
  ).toBeCloseTo(84);
});

it("does not relax frontier quality requirements", () => {
  const result = optimizeWorkload(
    {
      lines: [
        {
          ...baselineWorkload,
          qualityRequirement: "frontier",
        },
      ],
    },
    catalog
  );

  expect(
    result.lines[0].routingScenario
  ).toBeNull();

  expect(
    result.totalMonthlyCostWithRouting
  ).toBeCloseTo(
    result.totalOptimizedMonthlyCost
  );
});

it("aggregates routing savings across multiple workloads", () => {
  const result = optimizeWorkload(
    {
      lines: [
        baselineWorkload,
        {
          ...baselineWorkload,
          id: "workload-2",
        },
      ],
    },
    catalog
  );

  expect(
    result.totalMonthlyCostWithRouting
  ).toBeCloseTo(532);

  expect(
    result.totalSavingsWithRouting.monthlyUsd
  ).toBeCloseTo(2968);
});
it("calculates commitment from the selected model list price", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.totalOptimizedMonthlyCost
  ).toBeCloseTo(350);

  expect(
    result.totalMonthlyCostWithCommitment
  ).toBeCloseTo(280);
});

it("does not stack commitment with cheaper cache and batch pricing", () => {
  const result = optimizeWorkload(
    {
      lines: [
        {
          ...baselineWorkload,
          qualityRequirement: "frontier",
        },
      ],
    },
    catalog
  );

  expect(
    result.totalOptimizedMonthlyCost
  ).toBeCloseTo(1184);

  expect(
    result.totalMonthlyCostWithCommitment
  ).toBeCloseTo(1184);
});

it("never increases expenditure in the commitment scenario", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.totalMonthlyCostWithCommitment
  ).toBeLessThanOrEqual(
    result.totalOptimizedMonthlyCost
  );
});

it("includes model comparisons for each workload", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  expect(
    result.lines[0].modelComparisons
  ).toHaveLength(2);
});

it("comparison cost matches primary optimization", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  const recommended =
    result.lines[0].modelComparisons.find(
      (model) => model.isRecommended
    );

  expect(
    recommended?.optimizedMonthlyCost
  ).toBeCloseTo(
    result.lines[0].optimizedPlan.monthlyCost
  );
});

it("comparison savings match primary savings", () => {
  const result = optimizeWorkload(
    { lines: [baselineWorkload] },
    catalog
  );

  const recommended =
    result.lines[0].modelComparisons.find(
      (model) => model.isRecommended
    );

  expect(
    recommended?.savings.monthlyUsd
  ).toBeCloseTo(
    result.lines[0].savings.monthlyUsd
  );
});
});