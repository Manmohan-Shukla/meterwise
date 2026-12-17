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

export function assertNonNegative(
  value: number,
  field: string
): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid ${field}: ${value}`);
  }
}

export function calculateMonthlyCost(
  line: WorkloadLine,
  model: ModelPricing
): CostBreakdown {
  assertNonNegative(
    line.requestsPerMonth,
    "requests per month"
  );

  assertNonNegative(
    line.avgInputTokens,
    "input tokens"
  );

  assertNonNegative(
    line.avgOutputTokens,
    "output tokens"
  );

  const pricing = resolveContextPricing(
    model,
    line.avgInputTokens
  );

  assertNonNegative(
    pricing.rates.input,
    "input price"
  );

  assertNonNegative(
    pricing.rates.output,
    "output price"
  );

  const totalInputTokens =
    line.requestsPerMonth * line.avgInputTokens;

  const totalOutputTokens =
    line.requestsPerMonth * line.avgOutputTokens;

  const inputCost =
    (totalInputTokens / TOKENS_PER_MILLION) *
    pricing.rates.input;

  const outputCost =
    (totalOutputTokens / TOKENS_PER_MILLION) *
    pricing.rates.output;

  return {
    inputCost,
    outputCost,
    cacheReadCost: 0,
    cacheWriteCost: 0,
    totalCost: inputCost + outputCost,
  };
}