import type {
  WorkloadLine,
  ModelPricing,
  CostBreakdown,
} from "@/lib/types";

import {
  TOKENS_PER_MILLION,
} from "@/lib/pricing/constants";

import {
  resolveContextPricing,
} from "@/lib/pricing/lookup";

import {
  calculateMonthlyCost,
  assertNonNegative,
} from "./calculator";

import {
  assertValidShare,
} from "./caching";

export function calculateBatchCost(
  line: WorkloadLine,
  model: ModelPricing
): CostBreakdown {
  assertValidShare(
    line.batchEligibleShare,
    "batch eligible share"
  );

  const baseline = calculateMonthlyCost(
    line,
    model
  );

  const pricing = resolveContextPricing(
    model,
    line.avgInputTokens
  );

  if (
    !pricing.batch ||
    line.batchEligibleShare === 0
  ) {
    return baseline;
  }

  const batchRates = pricing.batch.rates;

  assertNonNegative(
    batchRates.input,
    "batch input price"
  );

  assertNonNegative(
    batchRates.output,
    "batch output price"
  );

  const batchRequests =
    line.requestsPerMonth *
    line.batchEligibleShare;

  const realtimeRequests =
    line.requestsPerMonth -
    batchRequests;

  const realtimeInputCost =
    (realtimeRequests *
      line.avgInputTokens /
      TOKENS_PER_MILLION) *
    pricing.rates.input;

  const realtimeOutputCost =
    (realtimeRequests *
      line.avgOutputTokens /
      TOKENS_PER_MILLION) *
    pricing.rates.output;

  const batchInputCost =
    (batchRequests *
      line.avgInputTokens /
      TOKENS_PER_MILLION) *
    batchRates.input;

  const batchOutputCost =
    (batchRequests *
      line.avgOutputTokens /
      TOKENS_PER_MILLION) *
    batchRates.output;

  const inputCost =
    realtimeInputCost + batchInputCost;

  const outputCost =
    realtimeOutputCost + batchOutputCost;

  return {
    inputCost,
    outputCost,
    cacheReadCost: 0,
    cacheWriteCost: 0,

    totalCost:
      inputCost + outputCost,
  };
}