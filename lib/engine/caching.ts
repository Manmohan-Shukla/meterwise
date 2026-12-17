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

export function assertValidShare(
  value: number,
  field: string
): void {
  if (
    !Number.isFinite(value) ||
    value < 0 ||
    value > 1
  ) {
    throw new Error(
      `Invalid ${field}: ${value}. Expected 0 to 1.`
    );
  }
}

export function calculateCachedCost(
  line: WorkloadLine,
  model: ModelPricing,
  cacheHitRate: number
): CostBreakdown {
  assertValidShare(
    cacheHitRate,
    "cache hit rate"
  );

  assertValidShare(
    line.repeatedPrefixShare,
    "repeated prefix share"
  );

  const baseline = calculateMonthlyCost(
    line,
    model
  );

  const pricing = resolveContextPricing(
    model,
    line.avgInputTokens
  );

  const cache = pricing.cache;

  if (
    !cache ||
    line.repeatedPrefixShare === 0 ||
    cacheHitRate === 0 ||
    line.requestsPerMonth === 0
  ) {
    return baseline;
  }

  assertNonNegative(
    cache.read,
    "cache read price"
  );

  if (cache.write !== null) {
    assertNonNegative(
      cache.write,
      "cache write price"
    );
  }

  const prefixTokensPerRequest = Math.floor(
    line.avgInputTokens *
    line.repeatedPrefixShare
  );

  const minimumPrefixTokens =
    cache.minimumPrefixTokens ?? 0;

  if (
    prefixTokensPerRequest === 0 ||
    prefixTokensPerRequest < minimumPrefixTokens
  ) {
    return baseline;
  }

  const totalInputTokens =
    line.requestsPerMonth *
    line.avgInputTokens;

  const eligiblePrefixTokens =
    line.requestsPerMonth *
    prefixTokensPerRequest;

  const cacheReadTokens =
    eligiblePrefixTokens * cacheHitRate;

  const cacheMissTokens =
    eligiblePrefixTokens - cacheReadTokens;

  // A null write price means cache misses
  // are billed at the normal input rate.
  const cacheWriteTokens =
    cache.write !== null
      ? cacheMissTokens
      : 0;

  const regularInputTokens =
    totalInputTokens -
    cacheReadTokens -
    cacheWriteTokens;

  const inputCost =
    (regularInputTokens / TOKENS_PER_MILLION) *
    pricing.rates.input;

  const cacheReadCost =
    (cacheReadTokens / TOKENS_PER_MILLION) *
    cache.read;

  const cacheWriteCost =
    (cacheWriteTokens / TOKENS_PER_MILLION) *
    (cache.write ?? 0);

  const outputCost = baseline.outputCost;

  return {
    inputCost,
    outputCost,
    cacheReadCost,
    cacheWriteCost,

    totalCost:
      inputCost +
      outputCost +
      cacheReadCost +
      cacheWriteCost,
  };
}