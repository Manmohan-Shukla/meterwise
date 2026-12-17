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
  COST_EPSILON,
  DEFAULT_CACHE_HIT_RATE,
} from "@/lib/pricing/constants";

import { workloadSchema } from "@/lib/validation/workload";
import { getModelPricing } from "@/lib/pricing/lookup";
import { isModelEligible } from "@/lib/pricing/tiers";

import { calculateMonthlyCost } from "./calculator";
import { calculatePlanCost } from "./allocation";
import { calculateSavings } from "./savings";
import { applyCommitmentDiscount } from "./commitment";
import { selectBestCandidate } from "./candidates";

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
    applied: before - after > COST_EPSILON,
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
        model.sources.map((source) => source.url)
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

  const steps: OptimizationStep[] = [];
  const warnings: string[] = [];

  const assumptions: string[] = [
    "All prices are expressed in USD.",
    "Token consumption is assumed equivalent across models.",
    "Cache hit rates are estimates.",
    "Taxes and infrastructure costs are excluded.",
  ];

  // Evaluate every eligible model with all supported
  // caching and batch configurations.

  const bestCandidate = selectBestCandidate(
    line,
    currentModel,
    catalog.models
  );

  const selectedModel = bestCandidate.model;

  const modelChanged =
    selectedModel.provider !== currentModel.provider ||
    selectedModel.modelId !== currentModel.modelId;

  const sourceUrls = getSourceUrls([
    currentModel,
    selectedModel,
  ]);

  // Begin with the selected model's standard pricing.
  // Reconstruct the incremental savings ledger.

  let allocations: TrafficAllocation[] = [
    {
      ...bestCandidate.allocation,
      cacheHitShare: 0,
      batchShare: 0,
    },
  ];

  let runningCost = calculatePlanCost(
    line,
    allocations,
    catalog.models
  ).totalCost;

  // LEVER 1: MODEL REPLACEMENT

  steps.push(
    createStep(
      "model-downgrade",
      currentCost.totalCost,
      runningCost,

      modelChanged
        ? `Replace ${currentModel.displayName} with ${selectedModel.displayName}.`
        : "Retain the current model because its optimized configuration is competitive.",

      [
        "Models are selected using final optimized costs.",
        "Alternative models must satisfy quality and context requirements.",
      ],

      sourceUrls
    )
  );

  // LEVER 2: INTELLIGENT ROUTING
  // Partial routing is evaluated in the next stage.

  steps.push(
    createStep(
      "intelligent-routing",
      runningCost,
      runningCost,

      "No partial routing recommendation is applied in the current single-model candidate plan.",

      [
        "Routing requires evidence that simpler requests can use a lower-cost model.",
      ],

      sourceUrls
    )
  );

  // LEVER 3: PROMPT CACHING

  const cachingBefore = runningCost;

  allocations = allocations.map((allocation) => ({
    ...allocation,
    cacheHitShare:
      bestCandidate.allocation.cacheHitShare,
  }));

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

      bestCandidate.allocation.cacheHitShare > 0
        ? "Enable caching for eligible repeated prefixes."
        : "Caching is unsupported or does not improve the selected configuration.",

      [
        `Assumed cache hit rate: ${DEFAULT_CACHE_HIT_RATE * 100}%.`,
        "Provider-specific cache eligibility rules apply.",
      ],

      sourceUrls
    )
  );

  // LEVER 4: BATCH PROCESSING

  const batchBefore = runningCost;

  allocations = allocations.map((allocation) => ({
    ...allocation,
    batchShare:
      bestCandidate.allocation.batchShare,
  }));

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

      bestCandidate.allocation.batchShare > 0
        ? "Move eligible delay-tolerant requests to batch pricing."
        : "Batch processing is unsupported or does not improve the selected configuration.",

      [
        "Batch traffic is limited to the user-defined eligible share.",
        "Cache and batch discounts are combined only when explicitly supported.",
      ],

      sourceUrls
    )
  );

  // INVARIANT 1:
  // Reconstructed plan must match the selected candidate.

  if (
    Math.abs(
      runningCost - bestCandidate.monthlyCost
    ) > COST_EPSILON
  ) {
    throw new Error(
      "Candidate cost reconciliation failed"
    );
  }

  // INVARIANT 2:
  // Optimized cost must never exceed baseline.

  if (
    runningCost >
    currentCost.totalCost + COST_EPSILON
  ) {
    throw new Error(
      "Optimized cost exceeds baseline cost"
    );
  }

  // INVARIANT 3:
  // Incremental savings must equal total savings.

  const incrementalSavings = steps.reduce(
    (sum, step) => sum + step.savingsUsd,
    0
  );

  const actualSavings =
    currentCost.totalCost - runningCost;

  if (
    Math.abs(
      incrementalSavings - actualSavings
    ) > COST_EPSILON
  ) {
    throw new Error(
      "Optimization savings reconciliation failed"
    );
  }

  // LEVER 5: COMMITTED CAPACITY
  // Separate hypothetical scenario.

  const costWithCommitment =
    applyCommitmentDiscount(runningCost);

  steps.push(
    createStep(
      "committed-capacity",
      runningCost,
      costWithCommitment,

      "Hypothetical committed-capacity discount.",

      [
        "Assumes a flat 20% discount.",
        "Not a guaranteed provider offer.",
        "Discount stacking is not guaranteed.",
      ]
    )
  );

  const eligibleAlternatives =
    catalog.models.filter((model) => {
      const sameModel =
        model.provider === currentModel.provider &&
        model.modelId === currentModel.modelId;

      return (
        !sameModel &&
        isModelEligible(
          model,
          line.taskType,
          line.qualityRequirement,
          line.avgInputTokens,
          line.avgOutputTokens
        )
      );
    });

  if (eligibleAlternatives.length === 0) {
    warnings.push(
      "No alternative models have sufficient quality and context evidence."
    );
  }

  if (
    !isModelEligible(
      currentModel,
      line.taskType,
      line.qualityRequirement,
      line.avgInputTokens,
      line.avgOutputTokens
    )
  ) {
    warnings.push(
      "The current model's suitability has not been independently established for this workload."
    );
  }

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

    savingsWithCommitment: calculateSavings(
      currentCost.totalCost,
      costWithCommitment
    ),
  };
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