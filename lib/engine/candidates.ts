import type {
  WorkloadLine,
  ModelPricing,
  TrafficAllocation,
} from "@/lib/types";
import { DEFAULT_ROUTING_SHARE } from "@/lib/pricing/constants";
import {
  DEFAULT_CACHE_HIT_RATE,
  COST_EPSILON,
} from "@/lib/pricing/constants";
import { calculateMonthlyCost } from "./calculator";
import { resolveContextPricing } from "@/lib/pricing/lookup";
import { isModelEligible } from "@/lib/pricing/tiers";
import { calculateAllocationCost } from "./allocation";

export interface CandidateResult {
  model: ModelPricing;
  allocation: TrafficAllocation;
  monthlyCost: number;
}

export interface RoutingCandidateResult {
  allocations: TrafficAllocation[];
  monthlyCost: number;
  assumptions: string[];
  requiresValidation: boolean;
}

export function evaluateRoutingCandidate(
  line: WorkloadLine,
  primaryModel: ModelPricing,
  models: ModelPricing[]
): RoutingCandidateResult | null {
  // Never relax frontier requirements.
  // Cheapest workloads already permit basic models.

  if (line.qualityRequirement !== "good-enough") {
    return null;
  }

  if (
    !isModelEligible(
      primaryModel,
      line.taskType,
      line.qualityRequirement,
      line.avgInputTokens,
      line.avgOutputTokens
    )
  ) {
    return null;
  }

  const baseline = evaluateBestAllocation(
    line,
    primaryModel
  );

  const primaryShare =
    1 - DEFAULT_ROUTING_SHARE;

  const primaryCandidate =
    evaluateBestAllocation(
      line,
      primaryModel,
      primaryShare
    );

  let best: RoutingCandidateResult | null = null;

  let bestCost = baseline.monthlyCost;

  for (const targetModel of models) {
    const sameModel =
      targetModel.provider === primaryModel.provider &&
      targetModel.modelId === primaryModel.modelId;

    if (sameModel) {
      continue;
    }

    // Only the assumed simple traffic is evaluated
    // against the relaxed quality requirement.

    const eligible = isModelEligible(
      targetModel,
      line.taskType,
      "cheapest",
      line.avgInputTokens,
      line.avgOutputTokens
    );

    if (!eligible) {
      continue;
    }

    const targetCandidate =
      evaluateBestAllocation(
        line,
        targetModel,
        DEFAULT_ROUTING_SHARE
      );

    const monthlyCost =
      primaryCandidate.monthlyCost +
      targetCandidate.monthlyCost;

    if (
      monthlyCost <
      bestCost - COST_EPSILON
    ) {
      bestCost = monthlyCost;

      best = {
        allocations: [
          primaryCandidate.allocation,
          targetCandidate.allocation,
        ],

        monthlyCost,

        requiresValidation: true,

        assumptions: [
          "30% of requests are assumed to be simpler tasks.",
          "Simpler requests may be suitable for a lower-quality model.",
          "A routing classifier and representative quality evaluation are required before deployment.",
          "Token consumption and discount eligibility are assumed proportional across traffic groups.",
          "Routing infrastructure and classifier costs are excluded.",
        ],
      };
    }
  }

  return best;
}




export function evaluateBestAllocation(
  line: WorkloadLine,
  model: ModelPricing,
  requestShare = 1
): CandidateResult {
  const pricing = resolveContextPricing(
    model,
    line.avgInputTokens
  );

  const baseAllocation: TrafficAllocation = {
    model: {
      provider: model.provider,
      modelId: model.modelId,
    },
    requestShare,
    batchShare: 0,
    cacheHitShare: 0,
  };

  const supportsCaching = Boolean(
    pricing.cache || pricing.batch?.cachePricing
  );

  const cacheOptions = supportsCaching
    ? [0, DEFAULT_CACHE_HIT_RATE]
    : [0];

  const batchOptions = pricing.batch
    ? [0, line.batchEligibleShare]
    : [0];

  let best: CandidateResult = {
    model,
    allocation: baseAllocation,
    monthlyCost: calculateAllocationCost(
      line,
      baseAllocation,
      model
    ).totalCost,
  };

  for (const cacheHitShare of cacheOptions) {
    for (const batchShare of batchOptions) {
      const allocation: TrafficAllocation = {
        ...baseAllocation,
        cacheHitShare,
        batchShare,
      };

      const monthlyCost = calculateAllocationCost(
        line,
        allocation,
        model
      ).totalCost;

      if (
        monthlyCost <
        best.monthlyCost - COST_EPSILON
      ) {
        best = {
          model,
          allocation,
          monthlyCost,
        };
      }
    }
  }

  return best;
}

export function selectBestCandidate(
  line: WorkloadLine,
  currentModel: ModelPricing,
  models: ModelPricing[]
): CandidateResult {
  let best = evaluateBestAllocation(
    line,
    currentModel
  );

  for (const model of models) {
    const eligible = isModelEligible(
      model,
      line.taskType,
      line.qualityRequirement,
      line.avgInputTokens,
      line.avgOutputTokens
    );

    if (!eligible) {
      continue;
    }

    const candidate = evaluateBestAllocation(
      line,
      model
    );

    if (
      candidate.monthlyCost <
      best.monthlyCost - COST_EPSILON
    ) {
      best = candidate;
    }
  }

  return best;
}


export function evaluateOriginalModelRouting(
  line: WorkloadLine,
  currentModel: ModelPricing,
  models: ModelPricing[]
): RoutingCandidateResult | null {
  // Never downgrade traffic when the user
  // explicitly requires frontier quality.

  if (line.qualityRequirement === "frontier") {
    return null;
  }

  const baselineCost = calculateMonthlyCost(
    line,
    currentModel
  ).totalCost;

  const routingShare = DEFAULT_ROUTING_SHARE;

  const primaryShare = 1 - routingShare;

  const primaryAllocation: TrafficAllocation = {
    model: {
      provider: currentModel.provider,
      modelId: currentModel.modelId,
    },

    requestShare: primaryShare,
    batchShare: 0,
    cacheHitShare: 0,
  };

  const primaryCost = calculateAllocationCost(
    line,
    primaryAllocation,
    currentModel
  ).totalCost;

  let best: RoutingCandidateResult | null = null;

  let bestCost = baselineCost;

  for (const targetModel of models) {
    // The assignment specifically requires
    // routing simple traffic to a small model.

    if (targetModel.size !== "small") {
      continue;
    }

    const sameModel =
      targetModel.provider === currentModel.provider &&
      targetModel.modelId === currentModel.modelId;

    if (sameModel) {
      continue;
    }

    const eligible = isModelEligible(
      targetModel,
      line.taskType,
      "cheapest",
      line.avgInputTokens,
      line.avgOutputTokens
    );

    if (!eligible) {
      continue;
    }

    const targetAllocation: TrafficAllocation = {
      model: {
        provider: targetModel.provider,
        modelId: targetModel.modelId,
      },

      requestShare: routingShare,
      batchShare: 0,
      cacheHitShare: 0,
    };

    const targetCost = calculateAllocationCost(
      line,
      targetAllocation,
      targetModel
    ).totalCost;

    const monthlyCost =
      primaryCost + targetCost;

    if (monthlyCost < bestCost - COST_EPSILON) {
      bestCost = monthlyCost;

      best = {
        allocations: [
          primaryAllocation,
          targetAllocation,
        ],

        monthlyCost,

        requiresValidation: true,

        assumptions: [
          "30% of requests are assumed to be sufficiently simple for a smaller model.",

          "70% of requests remain on the original model.",

          "Token consumption is assumed proportional across traffic groups.",

          "Caching and batch discounts are excluded to isolate routing savings.",

          "Representative workload evaluation is required before deployment.",

          "Routing classifier and infrastructure costs are excluded.",
        ],
      };
    }
  }

  return best;
}

