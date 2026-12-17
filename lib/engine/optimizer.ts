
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
  getTopModelComparisons,
} from "./comparisons";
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
import { calculateCommitmentCost } from "./commitment";
import {
  selectBestCandidate,
  evaluateRoutingCandidate,
  evaluateOriginalModelRouting,
} from "./candidates";

// ============================================
// OPTIMIZATION STEP HELPER
// ============================================

function createStep(
  lever: OptimizationLever,
  before: number,
  after: number,
  explanation: string,
  assumptions: string[] = [],
  sourceUrls: string[] = [],
  applied?: boolean
): OptimizationStep {
  return {
    lever,
    applied: applied ?? before - after > COST_EPSILON,
    costBefore: before,
    costAfter: after,
    savingsUsd: before - after,
    explanation,
    assumptions,
    sourceUrls: [...new Set(sourceUrls)],
  };
}

// ============================================
// PRICING SOURCE HELPER
// ============================================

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

// ============================================
// SINGLE WORKLOAD OPTIMIZATION
// ============================================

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

  // Evaluate all eligible models and their
  // supported discount configurations.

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

  // Reconstruct the incremental savings ledger
  // from the selected model's standard pricing.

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



  // ==========================================
  // LEVER 1: MODEL REPLACEMENT
  // ==========================================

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

      sourceUrls,
      modelChanged
    )
  );

  // ==========================================
  // LEVER 2: INTELLIGENT ROUTING
  // ==========================================

  // Conditional routing is evaluated separately
  // and excluded from primary savings.

  steps.push(
    createStep(
      "intelligent-routing",
      runningCost,
      runningCost,

      "Conditional routing opportunities are evaluated separately and excluded from primary savings until quality validation is completed.",

      [
        "Routing requires evidence that simpler requests can use a lower-cost model.",
        "Routing savings are reported as an independent scenario.",
      ],

      sourceUrls
    )
  );

  // ==========================================
  // LEVER 3: PROMPT CACHING
  // ==========================================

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

      sourceUrls,
      bestCandidate.allocation.cacheHitShare > 0
    )
  );

  // ==========================================
  // LEVER 4: BATCH PROCESSING
  // ==========================================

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

      sourceUrls,
      bestCandidate.allocation.batchShare > 0
    )
  );

  // ==========================================
  // FINANCIAL INVARIANTS
  // ==========================================

  // Use a scale-aware tolerance for large workloads.

  const tolerance =
    COST_EPSILON *
    Math.max(
      1,
      currentCost.totalCost,
      runningCost
    );

  // Invariant 1:
  // Reconstructed plan must match selected candidate.

  if (
    Math.abs(
      runningCost - bestCandidate.monthlyCost
    ) > tolerance
  ) {
    throw new Error(
      "Candidate cost reconciliation failed"
    );
  }

  // Invariant 2:
  // Optimized cost must never exceed baseline.

  if (
    runningCost >
    currentCost.totalCost + tolerance
  ) {
    throw new Error(
      "Optimized cost exceeds baseline cost"
    );
  }

  // Invariant 3:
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
    ) > tolerance
  ) {
    throw new Error(
      "Optimization savings reconciliation failed"
    );
  }

// ==========================================
// LEVER 5: COMMITTED CAPACITY
// ==========================================

// Calculate list-price expenditure for the
// selected model before cache or batch discounts.

const selectedModelListCost =
  calculateMonthlyCost(
    line,
    selectedModel
  ).totalCost;

const costWithCommitment =
  calculateCommitmentCost(
    selectedModelListCost,
    runningCost
  );

const commitmentImprovesCost =
  runningCost - costWithCommitment >
  COST_EPSILON;

steps.push(
  createStep(
    "committed-capacity",
    runningCost,
    costWithCommitment,

    commitmentImprovesCost
      ? "Meterline's hypothetical committed-capacity pricing provides additional savings."
      : "The existing optimized plan is cheaper than hypothetical committed-capacity pricing.",

    [
      "Assumes a flat 20% discount off the selected model's published list price.",
      "Commitment pricing is evaluated as an alternative to cache and batch discounts.",
      "Unverified discounts are not stacked.",
      "Actual commercial terms and minimum commitments may vary.",
      "Meterline's discount is an assignment assumption, not a confirmed commercial offer.",
    ],

    sourceUrls,
    commitmentImprovesCost
  )
);
  // ==========================================
  // QUALITY AND ELIGIBILITY WARNINGS
  // ==========================================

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

  // ==========================================
  // CONDITIONAL ROUTING SCENARIO
  // ==========================================

  const routingCandidate =
    evaluateRoutingCandidate(
      line,
      selectedModel,
      catalog.models
    );

  const routingScenario =
    routingCandidate &&
    routingCandidate.monthlyCost <
      runningCost - COST_EPSILON
      ? {
          allocations:
            routingCandidate.allocations,

          monthlyCost:
            routingCandidate.monthlyCost,

          savings: calculateSavings(
            currentCost.totalCost,
            routingCandidate.monthlyCost
          ),

          additionalMonthlySavings:
            runningCost -
            routingCandidate.monthlyCost,

          assumptions:
            routingCandidate.assumptions,

          requiresValidation:
            routingCandidate.requiresValidation,
        }
      : null;

  // Verify conditional routing costs independently.

  if (routingScenario) {
    const reconciledRoutingCost =
      calculatePlanCost(
        line,
        routingScenario.allocations,
        catalog.models
      ).totalCost;

    if (
      Math.abs(
        reconciledRoutingCost -
          routingScenario.monthlyCost
      ) > tolerance
    ) {
      throw new Error(
        "Routing cost reconciliation failed"
      );
    }

    warnings.push(
      "Conditional routing savings require workload-specific quality validation before deployment."
    );
  }

  const originalRoutingCandidate =
  evaluateOriginalModelRouting(
    line,
    currentModel,
    catalog.models
  );

const originalModelRoutingScenario =
  originalRoutingCandidate
    ? {
        allocations:
          originalRoutingCandidate.allocations,

        monthlyCost:
          originalRoutingCandidate.monthlyCost,

        savings: calculateSavings(
          currentCost.totalCost,
          originalRoutingCandidate.monthlyCost
        ),

        additionalMonthlySavings: Math.max(
          0,
          runningCost -
            originalRoutingCandidate.monthlyCost
        ),

        assumptions:
          originalRoutingCandidate.assumptions,

        requiresValidation:
          originalRoutingCandidate.requiresValidation,
      }
    : null;

if (originalModelRoutingScenario) {
  const recalculatedCost = calculatePlanCost(
    line,
    originalModelRoutingScenario.allocations,
    catalog.models
  ).totalCost;

  if (
    Math.abs(
      recalculatedCost -
        originalModelRoutingScenario.monthlyCost
    ) > tolerance
  ) {
    throw new Error(
      "Original-model routing cost reconciliation failed."
    );
  }
}

  const modelComparisons = getTopModelComparisons(
    line,
    currentModel,
    selectedModel,
    catalog.models
  );

  // ==========================================
  // RETURN SINGLE WORKLOAD RESULT
  // ==========================================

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

    routingScenario,
    originalModelRoutingScenario,
    modelComparisons,
  };
}

// ============================================
// MULTI-WORKLOAD OPTIMIZATION
// ============================================

export function optimizeWorkload(
  workload: Workload,
  catalog: PricingCatalog
): OptimizationResult {
  const validated =
    workloadSchema.parse(workload);

  const lines = validated.lines.map(
    (line) => optimizeLine(line, catalog)
  );

  // Aggregate baseline expenditure.

  const totalCurrentMonthlyCost =
    lines.reduce(
      (sum, line) =>
        sum + line.currentCost.totalCost,
      0
    );

  // Aggregate primary optimized expenditure.

  const totalOptimizedMonthlyCost =
    lines.reduce(
      (sum, line) =>
        sum + line.optimizedPlan.monthlyCost,
      0
    );

  // Aggregate hypothetical commitment scenario.

  const totalMonthlyCostWithCommitment =
    lines.reduce(
      (sum, line) =>
        sum + line.costWithCommitment,
      0
    );

  // Aggregate conditional routing scenario.
  // Fall back to the primary plan when routing
  // is unavailable or offers no improvement.

  const totalMonthlyCostWithRouting =
    lines.reduce(
      (sum, line) =>
        sum +
        (
          line.routingScenario?.monthlyCost ??
          line.optimizedPlan.monthlyCost
        ),
      0
    );

  const totalSavingsWithRouting =
    calculateSavings(
      totalCurrentMonthlyCost,
      totalMonthlyCostWithRouting
    );

  const totalMonthlyCostWithOriginalModelRouting = lines.reduce(
    (sum, line) => sum + (line.originalModelRoutingScenario?.monthlyCost ?? line.currentCost.totalCost),
    0
  );

  const totalSavingsWithOriginalModelRouting = calculateSavings(
    totalCurrentMonthlyCost,
    totalMonthlyCostWithOriginalModelRouting
  );

  // ==========================================
  // RETURN COMPLETE OPTIMIZATION RESULT
  // ==========================================

  return {
    lines,
    totalCurrentMonthlyCost,
    totalOptimizedMonthlyCost,
    totalMonthlyCostWithCommitment,
    totalMonthlyCostWithRouting,

    totalSavings: calculateSavings(
      totalCurrentMonthlyCost,
      totalOptimizedMonthlyCost
    ),

    totalSavingsWithCommitment:
      calculateSavings(
        totalCurrentMonthlyCost,
        totalMonthlyCostWithCommitment
      ),

    totalSavingsWithRouting,
    totalMonthlyCostWithOriginalModelRouting,
    totalSavingsWithOriginalModelRouting,

    pricingVersion: catalog.version,

    generatedAt: new Date().toISOString(),
  };
}
