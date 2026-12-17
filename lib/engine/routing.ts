import type {
  WorkloadLine,
  ModelPricing,
  CostBreakdown,
} from "@/lib/types";

import {
  calculateMonthlyCost,
} from "./calculator";

import {
  assertValidShare,
} from "./caching";

import {
  isModelEligible,
} from "@/lib/pricing/tiers";

export function calculateRoutingCost(
  line: WorkloadLine,
  currentModel: ModelPricing,
  targetModel: ModelPricing,
  routingShare: number
): CostBreakdown {
  assertValidShare(
    routingShare,
    "routing share"
  );

  const baseline = calculateMonthlyCost(
    line,
    currentModel
  );

  if (routingShare === 0) {
    return baseline;
  }

  const eligible = isModelEligible(
    targetModel,
    line.taskType,
    line.qualityRequirement,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  if (!eligible) {
    throw new Error(
      "Target model does not satisfy workload requirements"
    );
  }

  const currentRequests =
    line.requestsPerMonth *
    (1 - routingShare);

  const targetRequests =
    line.requestsPerMonth *
    routingShare;

  const currentCost = calculateMonthlyCost(
    {
      ...line,
      requestsPerMonth: currentRequests,
    },
    currentModel
  );

  const targetCost = calculateMonthlyCost(
    {
      ...line,
      provider: targetModel.provider,
      modelId: targetModel.modelId,
      requestsPerMonth: targetRequests,
    },
    targetModel
  );

  const inputCost =
    currentCost.inputCost +
    targetCost.inputCost;

  const outputCost =
    currentCost.outputCost +
    targetCost.outputCost;

  return {
    inputCost,
    outputCost,
    cacheReadCost: 0,
    cacheWriteCost: 0,
    totalCost: inputCost + outputCost,
  };
}