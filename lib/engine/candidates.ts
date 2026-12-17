import type {
  WorkloadLine,
  ModelPricing,
  TrafficAllocation,
} from "@/lib/types";

import {
  DEFAULT_CACHE_HIT_RATE,
  COST_EPSILON,
} from "@/lib/pricing/constants";

import { resolveContextPricing } from "@/lib/pricing/lookup";
import { isModelEligible } from "@/lib/pricing/tiers";
import { calculateAllocationCost } from "./allocation";

export interface CandidateResult {
  model: ModelPricing;
  allocation: TrafficAllocation;
  monthlyCost: number;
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
