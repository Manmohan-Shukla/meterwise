import type {
  WorkloadLine,
  ModelPricing,
  TrafficAllocation,
  CostBreakdown,
} from "@/lib/types";

import { getModelPricing, resolveContextPricing }
  from "@/lib/pricing/lookup";

import { calculateMonthlyCost } from "./calculator";

import {
  calculateCachedCost,
  assertValidShare,
} from "./caching";

export function combineCosts(
  costs: CostBreakdown[]
): CostBreakdown {
  return costs.reduce<CostBreakdown>(
    (total, cost) => ({
      inputCost:
        total.inputCost + cost.inputCost,

      outputCost:
        total.outputCost + cost.outputCost,

      cacheReadCost:
        total.cacheReadCost + cost.cacheReadCost,

      cacheWriteCost:
        total.cacheWriteCost + cost.cacheWriteCost,

      totalCost:
        total.totalCost + cost.totalCost,
    }),
    {
      inputCost: 0,
      outputCost: 0,
      cacheReadCost: 0,
      cacheWriteCost: 0,
      totalCost: 0,
    }
  );
}

export function calculateAllocationCost(
  line: WorkloadLine,
  allocation: TrafficAllocation,
  model: ModelPricing
): CostBreakdown {
  assertValidShare(
    allocation.requestShare,
    "request share"
  );

  assertValidShare(
    allocation.batchShare,
    "batch share"
  );

  assertValidShare(
    allocation.cacheHitShare,
    "cache hit share"
  );

  const pricing = resolveContextPricing(
    model,
    line.avgInputTokens
  );

  const allocatedRequests =
    line.requestsPerMonth *
    allocation.requestShare;

  const batchShare = pricing.batch
    ? allocation.batchShare
    : 0;

  const realtimeLine = {
    ...line,
    requestsPerMonth:
      allocatedRequests * (1 - batchShare),
  };

  const batchLine = {
    ...line,
    requestsPerMonth:
      allocatedRequests * batchShare,
  };

  const realtimeCost = calculateCachedCost(
    realtimeLine,
    pricing,
    allocation.cacheHitShare
  );

  if (!pricing.batch || batchShare === 0) {
    return realtimeCost;
  }

  // Use the explicitly published batch rates.
  // Only enable caching when combined batch
  // and cache pricing is available.

  const batchModel: ModelPricing = {
    ...pricing,

    rates: pricing.batch.rates,

    cache:
      pricing.batch.cachePricing ?? null,

    batch: null,

    // Context pricing has already been resolved.
    contextPricing: undefined,
  };

  const batchCost = batchModel.cache
    ? calculateCachedCost(
        batchLine,
        batchModel,
        allocation.cacheHitShare
      )
    : calculateMonthlyCost(
        batchLine,
        batchModel
      );

  return combineCosts([
    realtimeCost,
    batchCost,
  ]);
}

export function calculatePlanCost(
  line: WorkloadLine,
  allocations: TrafficAllocation[],
  models: ModelPricing[]
): CostBreakdown {
  const totalShare = allocations.reduce(
    (sum, allocation) =>
      sum + allocation.requestShare,
    0
  );

  if (Math.abs(totalShare - 1) > 1e-9) {
    throw new Error(
      "Traffic allocations must sum to 1"
    );
  }

  return combineCosts(
    allocations.map((allocation) => {
      const model = getModelPricing(
        models,
        allocation.model.provider,
        allocation.model.modelId
      );

      return calculateAllocationCost(
        line,
        allocation,
        model
      );
    })
  );
}