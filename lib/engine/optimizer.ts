import type {
  Workload,
  WorkloadLine,
  ModelPricing,
  PricingCatalog,
  TrafficAllocation,
  OptimizationLever,
  OptimizationStep,
  LineOptimizationResult,
  OptimizationResult,
} from "@/lib/types";

import {
  DEFAULT_CACHE_HIT_RATE,
  DEFAULT_ROUTING_SHARE,
  COST_EPSILON,
} from "@/lib/pricing/constants";

import { workloadSchema }
  from "@/lib/validation/workload";

import { getModelPricing }
  from "@/lib/pricing/lookup";

import { isModelEligible }
  from "@/lib/pricing/tiers";

import { calculateMonthlyCost }
  from "./calculator";

import {
  calculatePlanCost,
  calculateAllocationCost,
} from "./allocation";

import { calculateSavings }
  from "./savings";

import { applyCommitmentDiscount }
  from "./commitment";

function createAllocation(
  model: ModelPricing,
  requestShare = 1
): TrafficAllocation {
  return {
    model: {
      provider: model.provider,
      modelId: model.modelId,
    },

    requestShare,
    batchShare: 0,
    cacheHitShare: 0,
  };
}

function createStep(
  lever: OptimizationLever,
  before: number,
  after: number,
  explanation: string,
  assumptions: string[] = [],
  sourceUrls: string[] = []
): OptimizationStep {
  return {
    lever,

    applied:
      before - after > COST_EPSILON,

    costBefore: before,
    costAfter: after,

    savingsUsd: before - after,

    explanation,
    assumptions,

    sourceUrls: [...new Set(sourceUrls)],
  };
}

function getSourceUrls(
  models: ModelPricing[]
): string[] {
  return [
    ...new Set(
      models.flatMap((model) =>
        model.sources.map(
          (source) => source.url
        )
      )
    ),
  ];
}

function optimizeLine(
  line: WorkloadLine,
  catalog: PricingCatalog
): LineOptimizationResult {
  const currentModel = getModelPricing(
    catalog.models,
    line.provider,
    line.modelId
  );

  const currentCost = calculateMonthlyCost(
    line,
    currentModel
  );

  let allocations: TrafficAllocation[] = [
    createAllocation(currentModel),
  ];

  let runningCost = currentCost.totalCost;

  const steps: OptimizationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [];

  const eligibleModels = catalog.models.filter(
    (model) =>
      isModelEligible(
        model,
        line.taskType,
        line.qualityRequirement,
        line.avgInputTokens,
        line.avgOutputTokens
      )
  );

  // LEVER 1: MODEL DOWNGRADE

  let bestReplacement = currentModel;
  let bestReplacementCost = runningCost;

  for (const model of eligibleModels) {
    const cost = calculateMonthlyCost(
      line,
      model
    ).totalCost;

    if (
      cost <
      bestReplacementCost - COST_EPSILON
    ) {
      bestReplacement = model;
      bestReplacementCost = cost;
    }
  }

  const downgradeBefore = runningCost;

  if (
    bestReplacementCost <
    runningCost - COST_EPSILON
  ) {
    allocations = [
      createAllocation(bestReplacement),
    ];

    runningCost = bestReplacementCost;
  }

  steps.push(
    createStep(
      "model-downgrade",
      downgradeBefore,
      runningCost,

      runningCost < downgradeBefore
        ? `Replace ${currentModel.displayName} with ${bestReplacement.displayName}.`
        : "No cheaper quality-compatible replacement found.",

      [
        "Alternative models are assumed to consume equivalent token volumes.",
      ],

      getSourceUrls([
        currentModel,
        bestReplacement,
      ])
    )
  );

  // LEVER 2: INTELLIGENT ROUTING

  const routingBefore = runningCost;

  let bestRoutingPlan = allocations;
  let bestRoutingCost = runningCost;

  for (const target of eligibleModels) {
    const sameModel =
      target.provider === currentModel.provider &&
      target.modelId === currentModel.modelId;

    if (sameModel) {
      continue;
    }

    const candidate = [
      createAllocation(
        currentModel,
        1 - DEFAULT_ROUTING_SHARE
      ),

      createAllocation(
        target,
        DEFAULT_ROUTING_SHARE
      ),
    ];

    const candidateCost = calculatePlanCost(
      line,
      candidate,
      catalog.models
    ).totalCost;

    if (
      candidateCost <
      bestRoutingCost - COST_EPSILON
    ) {
      bestRoutingPlan = candidate;
      bestRoutingCost = candidateCost;
    }
  }

  allocations = bestRoutingPlan;
  runningCost = bestRoutingCost;

  steps.push(
    createStep(
      "intelligent-routing",
      routingBefore,
      runningCost,

      runningCost < routingBefore
        ? "Route simpler requests to a cheaper compatible model."
        : "Partial routing does not improve the selected plan.",

      [
        "30% of requests are assumed suitable for routing.",
        "All target models must meet the workload quality requirement.",
      ],

      getSourceUrls(eligibleModels)
    )
  );

  // LEVER 3: PROMPT CACHING

  const cachingBefore = runningCost;

  allocations = allocations.map(
    (allocation) => {
      const model = getModelPricing(
        catalog.models,
        allocation.model.provider,
        allocation.model.modelId
      );

      const candidate = {
        ...allocation,
        cacheHitShare:
          DEFAULT_CACHE_HIT_RATE,
      };

      const originalCost =
        calculatePlanAllocation(
          line,
          allocation,
          model
        );

      const candidateCost =
        calculatePlanAllocation(
          line,
          candidate,
          model
        );

      return candidateCost <
        originalCost - COST_EPSILON
        ? candidate
        : allocation;
    }
  );

  runningCost = calculatePlanCost(
    line,
    allocations,
    catalog.models
  ).totalCost;

  steps.push(
    createStep(
      "prompt-caching",
      cachingBefore,
      runningCost,

      runningCost < cachingBefore
        ? "Enable caching for eligible repeated prefixes."
        : "Caching is unsupported or does not reduce costs.",

      [
        "80% cache hit rate on eligible repeated prefixes.",
        "Actual cache performance depends on provider policies and request patterns.",
      ],

      getSourceUrls(
        allocations.map((allocation) =>
          getModelPricing(
            catalog.models,
            allocation.model.provider,
            allocation.model.modelId
          )
        )
      )
    )
  );

  // LEVER 4: BATCH PROCESSING

  const batchBefore = runningCost;

  allocations = allocations.map(
    (allocation) => {
      const model = getModelPricing(
        catalog.models,
        allocation.model.provider,
        allocation.model.modelId
      );

      const candidate = {
        ...allocation,
        batchShare: line.batchEligibleShare,
      };

      const originalCost =
        calculatePlanAllocation(
          line,
          allocation,
          model
        );

      const candidateCost =
        calculatePlanAllocation(
          line,
          candidate,
          model
        );

      return candidateCost <
        originalCost - COST_EPSILON
        ? candidate
        : allocation;
    }
  );

  runningCost = calculatePlanCost(
    line,
    allocations,
    catalog.models
  ).totalCost;

  steps.push(
    createStep(
      "batch-processing",
      batchBefore,
      runningCost,

      runningCost < batchBefore
        ? "Move delay-tolerant requests to batch pricing."
        : "Batch processing is unsupported or does not reduce costs.",

      [
        "Only the user-defined batch-eligible traffic is considered.",
        "Cache and batch discounts are combined only when explicitly supported.",
      ],

      getSourceUrls(
        allocations.map((allocation) =>
          getModelPricing(
            catalog.models,
            allocation.model.provider,
            allocation.model.modelId
          )
        )
      )
    )
  );

  // Safety invariant

  if (
    runningCost >
    currentCost.totalCost + COST_EPSILON
  ) {
    throw new Error(
      "Optimization invariant violated: optimized cost exceeds baseline"
    );
  }

  // LEVER 5: COMMITTED CAPACITY
  // Kept separate from standard optimization.

  const costWithCommitment =
    applyCommitmentDiscount(runningCost);

  steps.push(
    createStep(
      "committed-capacity",
      runningCost,
      costWithCommitment,

      "Hypothetical negotiated pricing scenario.",

      [
        "Assumes a flat 20% discount.",
        "Not a verified provider offer.",
        "Discount stacking is not guaranteed.",
      ]
    )
  );

  if (eligibleModels.length === 0) {
    warnings.push(
      "No alternative models have sufficient quality and context evidence."
    );
  }

  assumptions.push(
    "Prices are expressed in USD.",
    "Token consumption is assumed equivalent across models.",
    "Cache and routing percentages are estimates.",
    "Taxes and infrastructure costs are excluded."
  );

  return {
    workloadLineId: line.id,

    currentModel: {
      provider: currentModel.provider,
      modelId: currentModel.modelId,
    },

    currentCost,

    optimizedPlan: {
      allocations,
      steps,
      monthlyCost: runningCost,
      assumptions,
      warnings,
    },

    savings: calculateSavings(
      currentCost.totalCost,
      runningCost
    ),

    costWithCommitment,

    savingsWithCommitment:
      calculateSavings(
        currentCost.totalCost,
        costWithCommitment
      ),
  };
}

function calculatePlanAllocation(
  line: WorkloadLine,
  allocation: TrafficAllocation,
  model: ModelPricing
): number {
  return calculateAllocationCost(
    line,
    allocation,
    model
  ).totalCost;
}

export function optimizeWorkload(
  workload: Workload,
  catalog: PricingCatalog
): OptimizationResult {
  const validated =
    workloadSchema.parse(workload);

  const lines = validated.lines.map(
    (line) => optimizeLine(line, catalog)
  );

  const totalCurrentMonthlyCost =
    lines.reduce(
      (sum, line) =>
        sum + line.currentCost.totalCost,
      0
    );

  const totalOptimizedMonthlyCost =
    lines.reduce(
      (sum, line) =>
        sum + line.optimizedPlan.monthlyCost,
      0
    );

  const totalMonthlyCostWithCommitment =
    lines.reduce(
      (sum, line) =>
        sum + line.costWithCommitment,
      0
    );

  return {
    lines,

    totalCurrentMonthlyCost,

    totalOptimizedMonthlyCost,

    totalMonthlyCostWithCommitment,

    totalSavings: calculateSavings(
      totalCurrentMonthlyCost,
      totalOptimizedMonthlyCost
    ),

    totalSavingsWithCommitment:
      calculateSavings(
        totalCurrentMonthlyCost,
        totalMonthlyCostWithCommitment
      ),

    pricingVersion: catalog.version,

    generatedAt: new Date().toISOString(),
  };
}